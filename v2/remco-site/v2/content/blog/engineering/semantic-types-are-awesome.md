---
title: 'Semantic types are awesome'
publishedAt: '2026-02-11'
updatedAt: '2026-12-20'
summary: 'Name your values after what they mean, not just their primitive shape, and keep your types, database and data layer consistent.'
tags: ['Architecture', 'TypeScript', 'Drizzle', 'Engineering']
author: 'Remco Stoeten'
slug: 'semantic-types-are-awesome'
draft: false
---

When I worked at Brainstud I was introduced to a type strategy I'll call "semantic typing". You create types that describe what a value means, not just its primitive shape. It pays off most when you work in a team or on a large codebase.

<Notice title="Note">
Type aliases like `type ID = string` are names, not guarantees. TypeScript treats `ID` and `string` as the same type, so nothing stops you from passing a `PostId` where a `UserId` is expected. Branded types fix that, and I'll cover them in a follow-up article.
</Notice>

## The problem

An id can be a string or a number. A timestamp can be milliseconds or an ISO string. Without a convention, every developer picks one:

```ts
type Post = {
    id: string | number
    content: string
    createdAt: number | string
    updatedAt: number | string
}
```

## Name the meaning

Define the semantics once:

```ts title="types/semantics.ts"
export type ID = string
export type Timestamp = string
```

`Timestamp` is an ISO 8601 string. That's the decision, made once, for the whole codebase.

## Share the base shape

Every persisted object has an `id`, `createdAt` and `updatedAt`. Write that once:

```ts title="types/base.ts"
import type { ID, Timestamp } from './semantics'

export type Timestamps = {
    createdAt: Timestamp
    updatedAt: Timestamp
}

export type Entity = {
    id: ID
} & Timestamps

export type SoftDeletable = {
    deletedAt: Timestamp | null
}
```

This might look like overengineering, but it shortens onboarding and removes a whole class of "wait, is this milliseconds or an ISO string?" questions. More importantly, it gives the team a convention to follow instead of a free-for-all.

## A real domain example

This is from [Skriuw](https://skriuw.com), running in production. The semantics and base types live in a shared package:

```ts
import type { Entity } from './base'
import type { ID, Timestamp } from './semantics'

export type Note = Entity & {
    name: string
    content: string
    icon?: string
    coverImage?: string
    tags?: string[]
    parentFolderId?: ID
    pinned?: boolean
    pinnedAt?: Timestamp
    favorite?: boolean
    isPublic?: boolean
    publicId?: string | null
    userId?: ID
    type: 'note'
}
```

`Note` inherits `id`, `createdAt` and `updatedAt` through the intersection. Other models follow the same pattern and read like documentation:

```ts
import type { Entity, SoftDeletable } from './base'
import type { ID, Timestamp } from './semantics'

export type User = Entity & {
    username: string
    email: string
    avatarUrl?: string
    role: 'admin' | 'author' | 'reader'
}

export type Post = Entity &
    SoftDeletable & {
        authorId: ID
        title: string
        slug: string
        content: string
        published: boolean
        publishedAt?: Timestamp
        tags: string[]
    }
```

## Why this is better

- **One decision, one place.** The meaning of a timestamp is defined in `semantics.ts`, not rediscovered per file.
- **Readable intent.** `publishedAt: Timestamp` tells you more than `publishedAt: string`.
- **Consistent entities.** Every model gets the same base fields, so generic code can rely on them.

What it doesn't give you is protection against mixing values. `authorId: ID` accepts any `ID`, including a post's. That's what branded types are for.

## A generic data layer

Because every entity shares the same base, one generic function can create any of them. The caller provides the domain fields, and the data layer owns `id` and the timestamps:

```ts title="lib/create-entity.ts"
import type { Entity } from '@/types/base'

export type CreateInput<T extends Entity> = Omit<T, keyof Entity>

export async function create<T extends Entity>(
    storageKey: string,
    input: CreateInput<T>
): Promise<T> {
    const now = new Date().toISOString()
    const entity = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now
    } as T

    return entity
}
```

The constraint `T extends Entity` means this works for a `Note`, a `User` or a settings object, as long as it follows the base semantics. And because the input omits the base fields, a caller can't accidentally pass its own `id` or `createdAt`.

## The same idea in Drizzle

The database schema repeats the same pattern: every table needs an id and timestamps. Instead of writing those columns in every table, I put them in helpers and type each column with its semantic type.

One detail matters here. Drizzle's `timestamp()` returns a `Date` by default. `$type<Timestamp>()` only changes what TypeScript believes, not what Drizzle returns, so you need `mode: 'string'` for the type to be true at runtime.

```ts title="schema-helpers/base.ts"
import { timestamp, uuid } from 'drizzle-orm/pg-core'

import type { ID, Timestamp } from '@/types/semantics'

function now(): Timestamp {
    return new Date().toISOString()
}

export function timestampsSchema() {
    return {
        createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' })
            .notNull()
            .defaultNow()
            .$type<Timestamp>(),
        updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' })
            .notNull()
            .defaultNow()
            .$onUpdate(now)
            .$type<Timestamp>()
    }
}

export function softDeleteSchema() {
    return {
        deletedAt: timestamp('deleted_at', {
            withTimezone: true,
            mode: 'string'
        }).$type<Timestamp>()
    }
}

export function baseEntitySchema() {
    return {
        id: uuid('id').primaryKey().defaultRandom().$type<ID>(),
        ...timestampsSchema()
    }
}
```

`defaultNow()` only runs on insert, so `$onUpdate` keeps `updatedAt` honest on every update. Soft deletes are a separate helper that a table opts into by spreading it.

A table then only declares its own columns:

```ts title="schema/posts.ts"
import { boolean, pgTable, text } from 'drizzle-orm/pg-core'

import { baseEntitySchema, softDeleteSchema } from '../schema-helpers/base'

export const posts = pgTable('posts', {
    ...baseEntitySchema(),
    ...softDeleteSchema(),
    content: text('content').notNull(),
    published: boolean('published').notNull().default(false)
})
```

## One source of truth

Once the schema exists, you don't need to write `Post` by hand anymore. Derive it, so the type and the table can't drift apart:

```ts title="features/posts/types.ts"
import type { posts } from '@/db/schema/posts'

export type Post = typeof posts.$inferSelect
export type NewPost = typeof posts.$inferInsert
```

`NewPost` makes `id` and the timestamps optional, because the database fills them in. That's the same idea as `CreateInput<T>` above, now enforced by the schema itself.

## Wrapping up

Semantic types start as naming, and naming alone is worth it. Define what an id and a timestamp are, give every entity the same base, and build your data layer on that base. In the next article I'll make the compiler enforce it with branded types, so a `UserId` can never end up where a `PostId` belongs.
