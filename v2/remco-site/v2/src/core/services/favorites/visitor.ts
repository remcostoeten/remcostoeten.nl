import { createHmac } from 'node:crypto'

import { headers } from 'next/headers'

/**
 * @name networkOf
 * @description The part of an address that stands for one connection: an IPv4 address as it is, or the /64 prefix of an IPv6 address, inside which a device changes address freely.
 * @example networkOf('2001:db8::1') // '2001:db8:0:0'
 */
export function networkOf(ip: string) {
    if (!ip.includes(':') || ip.includes('.')) return ip

    const [head, tail] = ip.split('::')
    const start = head ? head.split(':') : []
    const end = tail ? tail.split(':') : []
    const zeros = Array<string>(Math.max(8 - start.length - end.length, 0)).fill('0')
    return [...start, ...zeros, ...end].slice(0, 4).join(':')
}

/**
 * @name visitorHash
 * @description Keyed hash of the visitor's network, so a vote is recognised without storing an IP address. Only cf-connecting-ip is read, because a client cannot forge it behind Cloudflare.
 * @example const visitor = await visitorHash()
 */
export async function visitorHash() {
    const secret = process.env.FAVORITE_SECRET
    if (!secret) throw new Error('FAVORITE_SECRET is not set')

    const ip = (await headers()).get('cf-connecting-ip') ?? 'local'
    return createHmac('sha256', secret).update(networkOf(ip)).digest('hex')
}
