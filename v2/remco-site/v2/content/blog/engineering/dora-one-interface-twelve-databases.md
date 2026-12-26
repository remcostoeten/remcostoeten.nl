---
title: 'Dora, one interface for twelve databases'
publishedAt: '2026-12-19'
updatedAt: '2026-12-23'
summary: 'Dora is my database client. It opens twelve kinds of databases and data files through one small Rust interface, and most of the work went into the ones that refuse to fit it.'
tags: ['Rust', 'Tauri', 'Databases', 'Open Source']
topic: 'Engineering'
author: 'Remco Stoeten'
slug: 'dora-one-interface-twelve-databases'
draft: true
---

Dora is my database client. It opens Postgres, MySQL, MariaDB, CockroachDB, SQL Server, SQLite, libSQL and Turso, Cloudflare D1, DuckDB, Redis, Valkey, and CSV, JSON and Parquet files. Built with Rust and Tauri, started in November 2025.

Each of those has a decent Rust library, so the count wasn't the problem. The table grid, the schema tree and the SQL console all want the same kind of data, and the databases don't agree on what that is.

## One trait

Every SQL database sits behind one Rust trait with five methods: split a query into statements, run one, describe the schema, check if the connection is alive, and say what kind of database it is. Results stream into a channel, so the grid shows the first rows while the rest is still loading. Writing rows and watching for changes are separate traits, so a read-only source only has to say no in one place.

## Engines and dialects

CockroachDB and MariaDB started as their own types next to Postgres and MySQL. Then I thought about Neon, Supabase and PlanetScale, and following that logic I'd end up with a Neon type that's just Postgres with another hostname.

So in June I split it into engines and dialects. An engine is a wire protocol and gets an adapter. A dialect is one vendor's flavour of it, mostly a label and a few flags. CockroachDB and MariaDB need a few different queries to read the schema. Dora detects the dialect when it connects.

## D1 and Redis

Cloudflare D1 has no wire protocol. You post a query to an HTTP endpoint and get JSON back. It speaks SQLite, so it reuses the SQLite code and only swaps how a query runs. D1 returns each row as a JSON object, and decoding that into a map sorted my columns alphabetically. Now Dora takes the column order from the first row.

Redis has no tables, no schema and no `SELECT`, so it skips the trait entirely. It has its own service for what Redis does: scan keys, read a key, set a TTL, edit a hash or a list. Scanning uses a cursor, because `KEYS *` on a production server is how you get yelled at. There's also a command box like `redis-cli`, where `FLUSHALL` and `FLUSHDB` need a typed confirmation.

## Big integers

The interface reads results with `JSON.parse`, which turns every number into a float, so integers above 2^53 get rounded without a warning. A large ID looks fine in the grid. Edit that row and the update goes to a key that doesn't exist, or worse, to one that does. This was in every database at once. Now integers outside the safe range travel as strings.

## DuckDB

DuckDB opens the CSV, JSON and Parquet files, and you can connect to it as a database too. Linking it in compiled all of DuckDB's C++ into the binary and doubled the Linux package. The `duckdb` command line tool can't bind parameters, so every cell edit would be SQL glued together from strings. So DuckDB now runs in a small helper process with the same Rust code, and the app sends it messages.

## Agents

Dora can also run as an MCP server, so an agent can list connections, read schemas and run queries. Every query is parsed and checked first. An agent can't write directly. It files a proposal, and nothing touches the database until I approve it in Dora.

The idea is that the interface asks what a database can do instead of checking which one it is. A few places still check for Redis by name, like the Docker manager.

Code is on [GitHub](https://github.com/remcostoeten/dora), and [the demo](https://doradb.app/app) runs in your browser.
