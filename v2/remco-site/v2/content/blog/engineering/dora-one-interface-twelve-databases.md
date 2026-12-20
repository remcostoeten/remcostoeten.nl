---
title: 'One interface for twelve databases'
publishedAt: '2026-12-19'
updatedAt: '2026-12-19'
summary: 'Dora talks to Postgres, MySQL, SQLite, SQL Server, DuckDB, Redis, Cloudflare D1 and a pile of files from one Rust interface. The interface is five methods. Everything interesting happens where an engine refuses to fit it.'
tags: ['Rust', 'Tauri', 'Databases', 'Open Source']
topic: 'Engineering'
author: 'Remco Stoeten'
slug: 'dora-one-interface-twelve-databases'
draft: true
---

Dora is my database client. It opens PostgreSQL, MySQL, MariaDB, CockroachDB, SQL Server, SQLite, libSQL and Turso, Cloudflare D1, DuckDB, Redis, Valkey and CSV, JSON and Parquet files. It's Rust and Tauri, and since the first commit on 3 November 2025 it has 791 commits and is at v0.48.

People assume the hard part is the number of drivers. It isn't. Every one of those has a decent Rust crate. The hard part is that a table grid, a schema tree and a SQL console all want the same shape of data, and the databases don't agree on what that shape is.

## The interface is small on purpose

Every SQL engine sits behind one trait:

```rust
#[async_trait]
pub trait DatabaseAdapter: Send + Sync {
    fn parse_statements(&self, query: &str) -> Result<Vec<ParsedStatement>, Error>;
    async fn execute_query(&self, stmt: ParsedStatement, sender: &ExecSender) -> Result<(), Error>;
    async fn get_schema(&self) -> Result<DatabaseSchema, Error>;
    fn is_connected(&self) -> bool;
    fn database_type(&self) -> DatabaseType;
}
```

Five methods. Parse a query into statements, run one, describe the schema, say whether you're still alive, say what you are. Results don't come back as a return value: `execute_query` pushes them into a channel, so the grid can draw the first page while the rest is still streaming in.

Writes live in a second trait, `WriteAdapter`: insert a row, update a cell, delete rows, duplicate, truncate, soft delete, dump. Live change monitoring is a third, `WatchAdapter`. Splitting them meant a read-only source only has to say no in one place.

## Engines, dialects and the CockroachDB mistake

Early on, CockroachDB and MariaDB were their own variants next to Postgres and MySQL. That looked fine until I thought about Neon, Supabase, Aurora and PlanetScale. Following the same logic I'd end up with `Database::Neon`, which is just Postgres with a different hostname.

So I wrote down a model in June and rebuilt around it:

```
Tier 1  MODEL     relational | document | key-value | columnar | ...
Tier 2  ENGINE    postgres | mysql | sqlite | duckdb | libsql | d1 | ...
Tier 3  DIALECT   vanilla | cockroach | neon | supabase ; mariadb | planetscale ; turso
```

An engine is a wire protocol and gets its own adapter. A dialect is a vendor flavour inside an engine and is an enum, not a trait:

```rust
Database::Postgres { client, use_simple_query, dialect: PgDialect, .. }
Database::MySQL    { client, dialect: MySqlDialect, .. }
```

I picked an enum because the set is closed. I ship every dialect myself, there are no plugins, and when I add a variant every `match` that forgets it stops compiling. Most dialects are pure metadata. Neon, Supabase and PlanetScale are a label, a preset and some capability flags, with zero extra code. CockroachDB and MariaDB carry a few overrides for introspection queries and type mapping. The dialect is detected at connect time.

The UI isn't supposed to care about any of this. Feature code asks a capability descriptor (`canEditRows`, `canInspectSchema`, `supportsTransactions` and so on) instead of checking which database it's talking to. That's the rule, anyway. There are still a few places, like the Docker manager, that check for `redis` by name.

{/* TODO: verify whether the capability descriptor is now resolved on the backend only, as the June design doc planned, or still defined twice (frontend source-caps.ts and backend dialect.rs) */}

## Two databases without a wire protocol

Cloudflare D1 and PostHog don't have a SQL wire protocol at all. You send a query to an HTTP endpoint with a bearer token and get JSON back.

D1 speaks SQLite, so it reuses the SQLite parser and schema code and only replaces execution. The catch was column order. D1 returns each row as a JSON object keyed by column name, and Dora builds `serde_json` without `preserve_order`, so decoding a row into a map sorted my columns alphabetically. The fix is to decode each row into an ordered `Vec<(String, Value)>` and take the column order from the first row. PostHog's HogQL API already returns ordered arrays, so that one is nearly a passthrough. PostHog is read-only: its `WriteAdapter` returns an error from every method.

{/* TODO: verify whether PostHog is a public data source in the current release; it is not in the README's list of twelve */}

## Redis doesn't have tables

Redis was the one that didn't fit at all. There is no schema to introspect, no rows, no `SELECT`. So it doesn't implement `DatabaseAdapter`. It has its own `KvService` with methods that match what Redis actually does: scan keys, read one key, set a TTL, set a hash field, push to a list.

Scanning is cursor-based, because `KEYS *` on a production instance is how you get yelled at:

```rust
pub struct KvScanRequest {
    pub cursor: Option<u64>,
    pub pattern: Option<String>,
    pub limit: Option<u32>,
}
```

Keys and values are bytes, not strings. A webview can't hold arbitrary bytes in JSON, so every key and value crosses the bridge as either UTF-8 or base64:

```rust
pub enum KvBytes {
    Utf8(String),
    Base64(String),
}
```

There's also a raw command box, where you type Redis commands as you would in `redis-cli`. Dora parses the command itself and treats `FLUSHALL` and `FLUSHDB` as destructive: they need a typed confirmation before they run.

## JavaScript can't count past 2^53

This bug was in every engine at once. The webview reads result rows with `JSON.parse`, which turns every number into a 64-bit float. Integers above 2^53 - 1 get rounded silently. A snowflake ID or a CockroachDB `unique_rowid()` comes back as a slightly different number. The grid shows it fine. Then you edit that row, and the update targets a key that doesn't exist, or worse, one that does.

The fix is small. Every integer outside the safe range goes over as a string, and every write path already accepts integers as strings:

```rust
const MAX_SAFE: i128 = 9_007_199_254_740_991;

pub(crate) fn i64_to_json(value: i64) -> serde_json::Value {
    if is_safe(value as i128) {
        serde_json::Value::from(value)
    } else {
        serde_json::Value::from(value.to_string())
    }
}
```

## DuckDB was half the binary

DuckDB does two jobs in Dora. It's a database you can connect to, and it's the engine behind opening CSV, JSON and Parquet files. Those files show up as read-only views inside a DuckDB session.

Linking it statically compiled the whole DuckDB C++ amalgamation into the app. The static library was about 114 MB, the stripped binary 68 MB, and the Linux `.deb` went from 14 MB to 29 MB when DuckDB landed. A cold release build spent a big part of its 30 minutes recompiling C++.

I looked at shelling out to the `duckdb` CLI and dropped it. The CLI can't bind parameters, so every cell edit would turn into string-interpolated SQL, which is an injection bug waiting to happen. What made the real fix possible was that every DuckDB type was already converted to serde types before it reached the rest of the app. So I moved DuckDB into a small helper process that runs the same Rust code, and the main app talks to it over a serializable RPC. The `DuckDbConnAdapter` forwards every call to that handle, so the rest of the app still sees the same three traits and doesn't know DuckDB moved.

{/* TODO: verify the current state of the "download libduckdb on first use" part of the design; the changelog confirms the helper process shipped */}

## The browser version is real Postgres

The web demo doesn't fake the backend with hard-coded JSON. The frontend has its own `DataAdapter` interface. On desktop it resolves to the Tauri adapter that calls into Rust. In a browser it loads a demo adapter that runs PGlite, which is Postgres compiled to WebAssembly. So the demo queries a real Postgres in your tab. The demo adapter is a dynamic import, so the desktop app never downloads it.

## Agents get proposals, not write access

Dora also runs as a headless MCP server over stdio, with no network listener. An agent can list connections, read schemas and run queries. Before a query runs, Dora parses it with `sqlparser` for the right SQL family and checks it against an allowlist of functions. MySQL's executable comments (`/*! ... */`) are refused outright, because they're a way to smuggle in statements the parser never sees.

Writes never run directly. An agent can only file a proposal: at most 50 statements and 256 KB, with a summary. It expires after 24 hours, and I approve it in Dora before anything touches the database.

## What I'd tell myself in November

Keep the interface boring. Five methods were enough for every SQL engine I added. Redis and the HTTP databases were never going to fit, and pretending they did would have made the trait worse for everything else. The real work sits at the edges: column order, number precision, bytes in JSON, a C++ library that doubled the download. That's where the 791 commits went.
