type Props = {
    title?: string
    tone?: 'note' | 'info' | 'warning'
    children: React.ReactNode
}

export function Notice({ title, tone = 'note', children }: Props) {
    return (
        <aside className='blog-notice' data-tone={tone}>
            {title ? <p className='blog-notice-title'>{title}</p> : null}
            <div className='blog-notice-body'>{children}</div>
        </aside>
    )
}
