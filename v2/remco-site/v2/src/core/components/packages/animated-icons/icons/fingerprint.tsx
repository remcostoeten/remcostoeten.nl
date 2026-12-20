import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './fingerprint.css'

export function AnimatedFingerprintIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='fingerprint' {...props}>
            <path data-ridge='core' pathLength={1} d='M12 12.5c0 3-.3 6-1 8.7' />
            <path
                data-ridge='inner'
                pathLength={1}
                d='M8.7 20.5c.5-2.6.8-5.3.8-8a2.5 2.5 0 0 1 5 0c0 1.2-.05 2.3-.15 3.5'
            />
            <path data-ridge='inner' pathLength={1} d='M13.9 19c-.15.9-.35 1.7-.6 2.5' />
            <path
                data-ridge='middle'
                pathLength={1}
                d='M5.6 18.5c.6-1.9.9-3.9.9-6a5.5 5.5 0 0 1 9.2-4.1'
            />
            <path
                data-ridge='middle'
                pathLength={1}
                d='M17.3 11c.15.5.2 1 .2 1.5c0 2.3-.2 4.5-.8 6.5'
            />
            <path data-ridge='outer' pathLength={1} d='M3.6 14a8.5 8.5 0 0 1 13.9-8' />
            <path
                data-ridge='outer'
                pathLength={1}
                d='M19.8 9.2c.5 1.1.7 2.2.7 3.3c0 1.6-.1 3-.4 4.5'
            />
        </AnimatedIconFrame>
    )
}
