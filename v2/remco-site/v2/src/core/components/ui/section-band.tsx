type Props = {
    label?: string
}

export function SectionBand({ label = '↕ 24' }: Props) {
    return (
        <div aria-hidden='true' className='ps-band'>
            <span>{label}</span>
        </div>
    )
}
