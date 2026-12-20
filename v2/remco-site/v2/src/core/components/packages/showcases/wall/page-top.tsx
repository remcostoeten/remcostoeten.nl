/**
 * @name PageTop
 * @description Marks the top of the document as the start of a page whose visible content lives in its layout, so Next scrolls there after a link click.
 * @example
 * <PageTop />
 */
export function PageTop() {
    return <div aria-hidden='true' className='absolute top-0' />
}
