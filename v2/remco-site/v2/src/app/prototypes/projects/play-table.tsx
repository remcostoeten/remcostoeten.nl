'use client'

import { useState } from 'react'

type Column = 'name' | 'email' | 'city'
type SortKey = Column | 'id'

type Customer = Record<Column, string> & {
    id: number
}

type Cell = {
    id: number
    column: Column
}

const customers: readonly Customer[] = [
    { id: 1, name: 'Mason Martin', email: 'mason.martin@example.com', city: 'San Diego' },
    { id: 2, name: 'Ava Jones', email: 'ava.jones@example.com', city: 'Philadelphia' },
    { id: 3, name: 'Mason Jackson', email: 'mason.jackson@example.com', city: 'Phoenix' },
    { id: 4, name: 'James Wilson', email: 'james.wilson@example.com', city: 'Fort Worth' },
    { id: 5, name: 'Mia Gonzalez', email: 'mia.gonzalez@example.com', city: 'San Antonio' },
    { id: 6, name: 'Harper Taylor', email: 'harper.taylor@example.com', city: 'Jacksonville' },
    { id: 7, name: 'Alexander Garcia', email: 'alexander.garcia@example.com', city: 'Dallas' }
]

const columns: readonly { key: SortKey; type: string; width: string }[] = [
    { key: 'id', type: 'serial', width: 'w-14' },
    { key: 'name', type: 'varchar(100)', width: 'w-40' },
    { key: 'email', type: 'varchar(255)', width: 'w-60' },
    { key: 'city', type: 'varchar(50)', width: 'w-32' }
]

function quote(value: string) {
    return `'${value.replaceAll("'", "''")}'`
}

export function Table() {
    const [rows, setRows] = useState(customers)
    const [filter, setFilter] = useState('')
    const [sort, setSort] = useState<SortKey>('id')
    const [descending, setDescending] = useState(false)
    const [editing, setEditing] = useState<Cell | null>(null)
    const [update, setUpdate] = useState<string | null>(null)

    const term = filter.trim().toLowerCase()
    const visible = rows
        .filter((row) => row.name.toLowerCase().includes(term))
        .toSorted((a, b) => {
            const order = sort === 'id' ? a.id - b.id : a[sort].localeCompare(b[sort])
            return descending ? -order : order
        })
    const where = term ? ` WHERE name ILIKE ${quote(`%${filter.trim()}%`)}` : ''
    const query = `SELECT * FROM customers${where} ORDER BY ${sort}${descending ? ' DESC' : ''};`

    function save({ id, column }: Cell, value: string) {
        setEditing(null)
        const row = rows.find((item) => item.id === id)
        if (!row || row[column] === value) return
        setRows((current) =>
            current.map((item) => (item.id === id ? { ...item, [column]: value } : item))
        )
        setUpdate(`UPDATE customers SET ${column} = ${quote(value)} WHERE id = ${id};`)
    }

    return (
        <div>
            <div className='flex items-center gap-3 border-b border-(--color-border-subtle) px-3 py-2 text-xs'>
                <span className='font-medium'>customers</span>
                <input
                    aria-label='Filter customers by name'
                    autoComplete='off'
                    className='ml-auto w-40 rounded border border-(--color-border-subtle) bg-transparent px-2 py-1 transition-colors duration-150 outline-none placeholder:text-muted-foreground focus:border-foreground/40'
                    name='filter'
                    onChange={(event) => {
                        setFilter(event.target.value)
                        setUpdate(null)
                    }}
                    placeholder='Filter by name'
                    value={filter}
                />
            </div>
            <div className='h-[249px] overflow-x-auto overflow-y-clip'>
                <table className='w-full min-w-145 table-fixed border-collapse text-left font-mono text-[11px]'>
                    <thead>
                        <tr>
                            {columns.map(({ key, type, width }) => (
                                <th
                                    aria-sort={
                                        sort === key
                                            ? descending
                                                ? 'descending'
                                                : 'ascending'
                                            : undefined
                                    }
                                    className={`border-b border-(--color-border-subtle) p-0 font-normal not-last:border-r ${width}`}
                                    key={key}
                                >
                                    <button
                                        className='flex h-8 w-full cursor-pointer items-baseline gap-1.5 px-3 leading-8 text-foreground transition-colors duration-150 outline-none hover:bg-(--color-button-bg) focus-visible:bg-(--color-button-bg)'
                                        onClick={() => {
                                            setDescending(sort === key && !descending)
                                            setSort(key)
                                            setUpdate(null)
                                        }}
                                        type='button'
                                    >
                                        {key}
                                        {key === 'id' ? null : (
                                            <span className='text-[9px] text-muted-foreground'>
                                                {type}
                                            </span>
                                        )}
                                        {sort === key ? (
                                            <span
                                                aria-hidden='true'
                                                className='ml-auto text-muted-foreground'
                                            >
                                                {descending ? '↓' : '↑'}
                                            </span>
                                        ) : null}
                                    </button>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {visible.map((row) => (
                            <tr className='even:bg-foreground/[0.03]' key={row.id}>
                                {columns.map(({ key }) => {
                                    const open = editing?.id === row.id && editing.column === key
                                    return (
                                        <td
                                            className='h-[31px] border-b border-(--color-border-subtle) p-0 not-last:border-r'
                                            key={key}
                                        >
                                            {key === 'id' ? (
                                                <span className='block px-3 text-right text-muted-foreground'>
                                                    {row.id}
                                                </span>
                                            ) : open ? (
                                                <input
                                                    aria-label={`${key} of row ${row.id}`}
                                                    autoComplete='off'
                                                    autoFocus
                                                    className='h-[30px] w-full bg-(--color-button-bg) px-3 outline-none'
                                                    defaultValue={row[key]}
                                                    maxLength={60}
                                                    name={key}
                                                    onBlur={(event) =>
                                                        save(editing, event.currentTarget.value)
                                                    }
                                                    onFocus={(event) =>
                                                        event.currentTarget.select()
                                                    }
                                                    onKeyDown={(event) => {
                                                        if (event.key === 'Enter')
                                                            save(editing, event.currentTarget.value)
                                                        if (event.key === 'Escape') setEditing(null)
                                                    }}
                                                />
                                            ) : (
                                                <button
                                                    className='block h-[30px] w-full cursor-text truncate px-3 text-left transition-colors duration-150 outline-none hover:bg-(--color-button-bg) focus-visible:bg-(--color-button-bg)'
                                                    onClick={() =>
                                                        setEditing({ id: row.id, column: key })
                                                    }
                                                    type='button'
                                                >
                                                    {row[key]}
                                                </button>
                                            )}
                                        </td>
                                    )
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
                {visible.length === 0 ? (
                    <p className='p-6 text-center text-xs text-muted-foreground'>
                        No customers match “{filter.trim()}”.
                    </p>
                ) : null}
            </div>
            <div className='flex items-center gap-4 border-t border-(--color-border-subtle) px-3 py-2 font-mono text-[10px] text-muted-foreground'>
                <code className='min-w-0 truncate' title={update ?? query}>
                    {update ?? query}
                </code>
                <span className='ml-auto shrink-0'>{visible.length} rows</span>
            </div>
        </div>
    )
}
