export function VersionToggle() {
    return (
        <div
            aria-label='Design version'
            className='flex items-center gap-1.5 font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase'
            role='group'
        >
            <a
                className="relative transition-colors outline-none after:absolute after:-inset-x-1.5 after:-inset-y-2 after:content-[''] hover:text-foreground focus-visible:text-foreground focus-visible:underline focus-visible:underline-offset-3"
                href='/v1'
                title='Show the previous design of the homepage'
            >
                v1
            </a>
            <span aria-hidden='true'>/</span>
            <span aria-current='true' className='text-foreground'>
                v2
            </span>
        </div>
    )
}
