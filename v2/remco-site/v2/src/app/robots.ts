import type { MetadataRoute } from 'next'

import { site } from '@/core/configs/site-config'

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/'
        },
        sitemap: `${site.url}/sitemap.xml`
    }
}
