import type { CSSProperties } from 'react'

type Props = {
    value: number
}

const strip = Array.from({ length: 20 }, (_, index) => index % 10)

export function DownloadCount({ value }: Props) {
    const text = value.toLocaleString('en')
    const digits = [...text].filter((char) => /\d/.test(char)).length
    let seen = 0

    return (
        <span className='whitespace-nowrap tabular-nums'>
            <span className='sr-only'>{text}</span>
            <span aria-hidden='true' className='inline-flex'>
                {[...text].map((char, index) => {
                    if (!/\d/.test(char)) return <span key={index}>{char}</span>
                    const order = digits - 1 - seen++
                    return (
                        <span className='odo' key={index}>
                            <span
                                className='odo-strip'
                                style={{ '--n': char, '--i': order } as CSSProperties}
                            >
                                {strip.map((digit, at) => (
                                    <span key={at}>{digit}</span>
                                ))}
                            </span>
                        </span>
                    )
                })}
            </span>{' '}
            downloads
        </span>
    )
}
