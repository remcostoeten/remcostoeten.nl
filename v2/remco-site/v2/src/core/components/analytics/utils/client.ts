import { createAnalytics } from '@spoar/sdk'
import { botSignals, errors, ignoreSelf, outboundLinks, speedInsights } from '@spoar/sdk/plugins'
import { replay } from '@spoar/sdk/replay'

import { recordingDeclined, sendRecording } from './recording-consent'

export const analytics =
    process.env.NODE_ENV === 'production'
        ? createAnalytics({
              project: 'remcostoeten.nl',
              key: 'pk_live_4573281993e581ed',
              endpoint: '/_ra',
              pageviews: false,
              plugins: [
                  botSignals(),
                  ignoreSelf(),
                  errors(),
                  outboundLinks(),
                  speedInsights(),
                  ...(recordingDeclined() ? [] : [replay({ fetch: sendRecording })])
              ]
          })
        : null
