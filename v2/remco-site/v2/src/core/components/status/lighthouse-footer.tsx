import { FooterNav } from '@/core/components/footer/components/footer-nav'

import { Lighthouse } from './lighthouse'

/**
 * @name LighthouseFooter
 * @description Footer with the Frisian lighthouse at night. While it is on the page, the Lemmer footer of the site stays hidden.
 * @example <LighthouseFooter />
 */
export function LighthouseFooter() {
    return (
        <footer aria-label='Footer' className='-mt-4' data-own-footer=''>
            <div className='pointer-events-none mask-t-from-60%'>
                <Lighthouse
                    label='A lighthouse in Frisia sweeping its beam over the IJsselmeer at night'
                    lit
                    storm={false}
                />
            </div>
            <div className='mx-6 flex items-start justify-between gap-4 border-t border-(--color-border-subtle) pt-3 pb-3.5 font-mono text-[10px] leading-4 tracking-[0.06em] text-muted-foreground uppercase'>
                <FooterNav className='flex flex-wrap gap-x-[18px] *:cursor-pointer *:py-1.5 *:uppercase *:transition-colors *:duration-150 *:outline-none *:hover:text-foreground *:focus-visible:text-foreground' />
                <p className='py-1.5 text-right whitespace-nowrap'>
                    Frisia, north of NL
                    <br />
                    52.84° N, 5.71° E
                </p>
            </div>
        </footer>
    )
}
