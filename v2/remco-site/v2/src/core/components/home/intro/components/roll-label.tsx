import { FlipLabel } from './flip-label'

type Props = {
    text: string
    hint: string
}

export function RollLabel({ text, hint }: Props) {
    return (
        <span className='roll'>
            <span className='roll-top'>
                <FlipLabel text={text} />
            </span>
            <span aria-hidden='true' className='roll-under'>
                {[...hint].map((char, index) => (
                    <span
                        className='roll-char'
                        key={index}
                        style={{ '--i': index } as React.CSSProperties}
                    >
                        {char === ' ' ? ' ' : char}
                    </span>
                ))}
            </span>
        </span>
    )
}
