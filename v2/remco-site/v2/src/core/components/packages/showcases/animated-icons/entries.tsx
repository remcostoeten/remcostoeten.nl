import type { ComponentType, ReactNode } from 'react'

import type { AnimatedIconProps } from '@/core/components/packages/animated-icons/icon-frame'
import { AnimatedAlertIcon } from '@/core/components/packages/animated-icons/icons/alert'
import { AnimatedAlertCircleIcon } from '@/core/components/packages/animated-icons/icons/alert-circle'
import { AnimatedApertureIcon } from '@/core/components/packages/animated-icons/icons/aperture'
import { AnimatedArchiveIcon } from '@/core/components/packages/animated-icons/icons/archive'
import { AnimatedArrowRightIcon } from '@/core/components/packages/animated-icons/icons/arrow-right'
import { AnimatedAttachmentIcon } from '@/core/components/packages/animated-icons/icons/attachment'
import { AnimatedBellIcon } from '@/core/components/packages/animated-icons/icons/bell'
import { AnimatedBoardIcon } from '@/core/components/packages/animated-icons/icons/board'
import { AnimatedBookmarkIcon } from '@/core/components/packages/animated-icons/icons/bookmark'
import { AnimatedCalendarIcon } from '@/core/components/packages/animated-icons/icons/calendar'
import { AnimatedCheckIcon } from '@/core/components/packages/animated-icons/icons/check'
import { AnimatedCheckCircleIcon } from '@/core/components/packages/animated-icons/icons/check-circle'
import { AnimatedClockIcon } from '@/core/components/packages/animated-icons/icons/clock'
import { AnimatedCloseIcon } from '@/core/components/packages/animated-icons/icons/close'
import { AnimatedCoffeeIcon } from '@/core/components/packages/animated-icons/icons/coffee'
import { AnimatedCommandIcon } from '@/core/components/packages/animated-icons/icons/command'
import { AnimatedCommentIcon } from '@/core/components/packages/animated-icons/icons/comment'
import { AnimatedCompassIcon } from '@/core/components/packages/animated-icons/icons/compass'
import { AnimatedContrastIcon } from '@/core/components/packages/animated-icons/icons/contrast'
import { AnimatedCopyIcon } from '@/core/components/packages/animated-icons/icons/copy'
import { AnimatedCradleIcon } from '@/core/components/packages/animated-icons/icons/cradle'
import { AnimatedCreditCardIcon } from '@/core/components/packages/animated-icons/icons/credit-card'
import { AnimatedDashboardIcon } from '@/core/components/packages/animated-icons/icons/dashboard'
import { AnimatedDatabaseIcon } from '@/core/components/packages/animated-icons/icons/database'
import { AnimatedDetailPanelIcon } from '@/core/components/packages/animated-icons/icons/detail-panel'
import { AnimatedDownloadIcon } from '@/core/components/packages/animated-icons/icons/download'
import { AnimatedEditIcon } from '@/core/components/packages/animated-icons/icons/edit'
import { AnimatedEyeIcon } from '@/core/components/packages/animated-icons/icons/eye'
import { AnimatedFilterIcon } from '@/core/components/packages/animated-icons/icons/filter'
import { AnimatedFingerprintIcon } from '@/core/components/packages/animated-icons/icons/fingerprint'
import { AnimatedFlagIcon } from '@/core/components/packages/animated-icons/icons/flag'
import { AnimatedFlaskIcon } from '@/core/components/packages/animated-icons/icons/flask'
import { AnimatedGitBranchIcon } from '@/core/components/packages/animated-icons/icons/git-branch'
import { AnimatedGlobeIcon } from '@/core/components/packages/animated-icons/icons/globe'
import { AnimatedHeartIcon } from '@/core/components/packages/animated-icons/icons/heart'
import { AnimatedHomeIcon } from '@/core/components/packages/animated-icons/icons/home'
import { AnimatedHourglassIcon } from '@/core/components/packages/animated-icons/icons/hourglass'
import { AnimatedImageIcon } from '@/core/components/packages/animated-icons/icons/image'
import { AnimatedInboxIcon } from '@/core/components/packages/animated-icons/icons/inbox'
import { AnimatedInfoIcon } from '@/core/components/packages/animated-icons/icons/info'
import { AnimatedKeyIcon } from '@/core/components/packages/animated-icons/icons/key'
import { AnimatedLayersIcon } from '@/core/components/packages/animated-icons/icons/layers'
import { AnimatedLinkIcon } from '@/core/components/packages/animated-icons/icons/link'
import { AnimatedListIcon } from '@/core/components/packages/animated-icons/icons/list'
import { AnimatedLoadingIcon } from '@/core/components/packages/animated-icons/icons/loading'
import { AnimatedLockIcon } from '@/core/components/packages/animated-icons/icons/lock'
import { AnimatedMailIcon } from '@/core/components/packages/animated-icons/icons/mail'
import { AnimatedMonitorIcon } from '@/core/components/packages/animated-icons/icons/monitor'
import { AnimatedMoreIcon } from '@/core/components/packages/animated-icons/icons/more'
import { AnimatedPlanetIcon } from '@/core/components/packages/animated-icons/icons/planet'
import { AnimatedPlusIcon } from '@/core/components/packages/animated-icons/icons/plus'
import { AnimatedProjectIcon } from '@/core/components/packages/animated-icons/icons/project'
import { AnimatedRefreshIcon } from '@/core/components/packages/animated-icons/icons/refresh'
import { AnimatedRoadmapIcon } from '@/core/components/packages/animated-icons/icons/roadmap'
import { AnimatedRouteIcon } from '@/core/components/packages/animated-icons/icons/route'
import { AnimatedSearchIcon } from '@/core/components/packages/animated-icons/icons/search'
import { AnimatedSendIcon } from '@/core/components/packages/animated-icons/icons/send'
import { AnimatedSettingsIcon } from '@/core/components/packages/animated-icons/icons/settings'
import { AnimatedShieldIcon } from '@/core/components/packages/animated-icons/icons/shield'
import { AnimatedSidebarIcon } from '@/core/components/packages/animated-icons/icons/sidebar'
import { AnimatedStarIcon } from '@/core/components/packages/animated-icons/icons/star'
import { AnimatedTagIcon } from '@/core/components/packages/animated-icons/icons/tag'
import { AnimatedTerminalIcon } from '@/core/components/packages/animated-icons/icons/terminal'
import { AnimatedThemeIcon } from '@/core/components/packages/animated-icons/icons/theme'
import { AnimatedToggleIcon } from '@/core/components/packages/animated-icons/icons/toggle'
import { AnimatedTrashIcon } from '@/core/components/packages/animated-icons/icons/trash'
import { AnimatedUploadIcon } from '@/core/components/packages/animated-icons/icons/upload'
import { AnimatedUserIcon } from '@/core/components/packages/animated-icons/icons/user'
import { AnimatedVoiceIcon } from '@/core/components/packages/animated-icons/icons/voice'
import { AnimatedVolumeIcon } from '@/core/components/packages/animated-icons/icons/volume'
import { AnimatedWavesIcon } from '@/core/components/packages/animated-icons/icons/waves'

import { iconMeta, type IconMeta } from './meta'

export type IconEntry = IconMeta & {
    id: string
    Icon: ComponentType<AnimatedIconProps>
    state?: {
        label: string
        prop: string
        render: (on: boolean, props: AnimatedIconProps) => ReactNode
    }
}

export const iconEntries: readonly IconEntry[] = [
    {
        id: 'check',
        ...iconMeta.check,
        Icon: AnimatedCheckIcon
    },
    {
        id: 'plus',
        ...iconMeta.plus,
        Icon: AnimatedPlusIcon
    },
    {
        id: 'search',
        ...iconMeta.search,
        Icon: AnimatedSearchIcon
    },
    {
        id: 'trash',
        ...iconMeta.trash,
        Icon: AnimatedTrashIcon
    },
    {
        id: 'bell',
        ...iconMeta.bell,
        Icon: AnimatedBellIcon,
        state: {
            label: 'Notification',
            prop: 'hasNotification',
            render: (on, props) => <AnimatedBellIcon hasNotification={on} {...props} />
        }
    },
    {
        id: 'settings',
        ...iconMeta.settings,
        Icon: AnimatedSettingsIcon
    },
    {
        id: 'calendar',
        ...iconMeta.calendar,
        Icon: AnimatedCalendarIcon
    },
    {
        id: 'roadmap',
        ...iconMeta.roadmap,
        Icon: AnimatedRoadmapIcon
    },
    {
        id: 'star',
        ...iconMeta.star,
        Icon: AnimatedStarIcon,
        state: {
            label: 'Filled',
            prop: 'filled',
            render: (on, props) => <AnimatedStarIcon filled={on} {...props} />
        }
    },
    {
        id: 'inbox',
        ...iconMeta.inbox,
        Icon: AnimatedInboxIcon
    },
    {
        id: 'arrow-right',
        ...iconMeta['arrow-right'],
        Icon: AnimatedArrowRightIcon
    },
    {
        id: 'copy',
        ...iconMeta.copy,
        Icon: AnimatedCopyIcon
    },
    {
        id: 'filter',
        ...iconMeta.filter,
        Icon: AnimatedFilterIcon
    },
    {
        id: 'close',
        ...iconMeta.close,
        Icon: AnimatedCloseIcon
    },
    {
        id: 'more',
        ...iconMeta.more,
        Icon: AnimatedMoreIcon
    },
    {
        id: 'edit',
        ...iconMeta.edit,
        Icon: AnimatedEditIcon
    },
    {
        id: 'user',
        ...iconMeta.user,
        Icon: AnimatedUserIcon
    },
    {
        id: 'archive',
        ...iconMeta.archive,
        Icon: AnimatedArchiveIcon
    },
    {
        id: 'tag',
        ...iconMeta.tag,
        Icon: AnimatedTagIcon
    },
    {
        id: 'link',
        ...iconMeta.link,
        Icon: AnimatedLinkIcon
    },
    {
        id: 'clock',
        ...iconMeta.clock,
        Icon: AnimatedClockIcon
    },
    {
        id: 'flag',
        ...iconMeta.flag,
        Icon: AnimatedFlagIcon
    },
    {
        id: 'comment',
        ...iconMeta.comment,
        Icon: AnimatedCommentIcon
    },
    {
        id: 'attachment',
        ...iconMeta.attachment,
        Icon: AnimatedAttachmentIcon
    },
    {
        id: 'refresh',
        ...iconMeta.refresh,
        Icon: AnimatedRefreshIcon
    },
    {
        id: 'check-circle',
        ...iconMeta['check-circle'],
        Icon: AnimatedCheckCircleIcon
    },
    {
        id: 'info',
        ...iconMeta.info,
        Icon: AnimatedInfoIcon
    },
    {
        id: 'warning',
        ...iconMeta.warning,
        Icon: AnimatedAlertIcon
    },
    {
        id: 'error',
        ...iconMeta.error,
        Icon: AnimatedAlertCircleIcon
    },
    {
        id: 'loading',
        ...iconMeta.loading,
        Icon: AnimatedLoadingIcon
    },
    {
        id: 'list',
        ...iconMeta.list,
        Icon: AnimatedListIcon
    },
    {
        id: 'board',
        ...iconMeta.board,
        Icon: AnimatedBoardIcon
    },
    {
        id: 'dashboard',
        ...iconMeta.dashboard,
        Icon: AnimatedDashboardIcon
    },
    {
        id: 'project',
        ...iconMeta.project,
        Icon: AnimatedProjectIcon
    },
    {
        id: 'layers',
        ...iconMeta.layers,
        Icon: AnimatedLayersIcon
    },
    {
        id: 'sidebar',
        ...iconMeta.sidebar,
        Icon: AnimatedSidebarIcon
    },
    {
        id: 'detail-panel',
        ...iconMeta['detail-panel'],
        Icon: AnimatedDetailPanelIcon
    },
    {
        id: 'lock',
        ...iconMeta.lock,
        Icon: AnimatedLockIcon
    },
    {
        id: 'mail',
        ...iconMeta.mail,
        Icon: AnimatedMailIcon
    },
    {
        id: 'key',
        ...iconMeta.key,
        Icon: AnimatedKeyIcon
    },
    {
        id: 'monitor',
        ...iconMeta.monitor,
        Icon: AnimatedMonitorIcon
    },
    {
        id: 'shield',
        ...iconMeta.shield,
        Icon: AnimatedShieldIcon
    },
    {
        id: 'contrast',
        ...iconMeta.contrast,
        Icon: AnimatedContrastIcon
    },
    {
        id: 'download',
        ...iconMeta.download,
        Icon: AnimatedDownloadIcon
    },
    {
        id: 'heart',
        ...iconMeta.heart,
        Icon: AnimatedHeartIcon,
        state: {
            label: 'Filled',
            prop: 'filled',
            render: (on, props) => <AnimatedHeartIcon filled={on} {...props} />
        }
    },
    {
        id: 'home',
        ...iconMeta.home,
        Icon: AnimatedHomeIcon
    },
    {
        id: 'eye',
        ...iconMeta.eye,
        Icon: AnimatedEyeIcon,
        state: {
            label: 'Off',
            prop: 'off',
            render: (on, props) => <AnimatedEyeIcon off={on} {...props} />
        }
    },
    {
        id: 'theme',
        ...iconMeta.theme,
        Icon: AnimatedThemeIcon,
        state: {
            label: 'Dark',
            prop: 'dark',
            render: (on, props) => <AnimatedThemeIcon dark={on} {...props} />
        }
    },
    {
        id: 'send',
        ...iconMeta.send,
        Icon: AnimatedSendIcon
    },
    {
        id: 'database',
        ...iconMeta.database,
        Icon: AnimatedDatabaseIcon
    },
    {
        id: 'terminal',
        ...iconMeta.terminal,
        Icon: AnimatedTerminalIcon
    },
    {
        id: 'globe',
        ...iconMeta.globe,
        Icon: AnimatedGlobeIcon
    },
    {
        id: 'volume',
        ...iconMeta.volume,
        Icon: AnimatedVolumeIcon,
        state: {
            label: 'Muted',
            prop: 'muted',
            render: (on, props) => <AnimatedVolumeIcon muted={on} {...props} />
        }
    },
    {
        id: 'upload',
        ...iconMeta.upload,
        Icon: AnimatedUploadIcon
    },
    {
        id: 'git-branch',
        ...iconMeta['git-branch'],
        Icon: AnimatedGitBranchIcon
    },
    {
        id: 'credit-card',
        ...iconMeta['credit-card'],
        Icon: AnimatedCreditCardIcon
    },
    {
        id: 'hourglass',
        ...iconMeta.hourglass,
        Icon: AnimatedHourglassIcon
    },
    {
        id: 'aperture',
        ...iconMeta.aperture,
        Icon: AnimatedApertureIcon
    },
    {
        id: 'command',
        ...iconMeta.command,
        Icon: AnimatedCommandIcon
    },
    {
        id: 'image',
        ...iconMeta.image,
        Icon: AnimatedImageIcon
    },
    {
        id: 'bookmark',
        ...iconMeta.bookmark,
        Icon: AnimatedBookmarkIcon,
        state: {
            label: 'Saved',
            prop: 'saved',
            render: (on, props) => <AnimatedBookmarkIcon saved={on} {...props} />
        }
    },
    {
        id: 'planet',
        ...iconMeta.planet,
        Icon: AnimatedPlanetIcon
    },
    {
        id: 'waves',
        ...iconMeta.waves,
        Icon: AnimatedWavesIcon
    },
    {
        id: 'cradle',
        ...iconMeta.cradle,
        Icon: AnimatedCradleIcon
    },
    {
        id: 'toggle',
        ...iconMeta.toggle,
        Icon: AnimatedToggleIcon,
        state: {
            label: 'On',
            prop: 'on',
            render: (on, props) => <AnimatedToggleIcon on={on} {...props} />
        }
    },
    {
        id: 'flask',
        ...iconMeta.flask,
        Icon: AnimatedFlaskIcon
    },
    {
        id: 'route',
        ...iconMeta.route,
        Icon: AnimatedRouteIcon
    },
    {
        id: 'fingerprint',
        ...iconMeta.fingerprint,
        Icon: AnimatedFingerprintIcon
    },
    {
        id: 'compass',
        ...iconMeta.compass,
        Icon: AnimatedCompassIcon
    },
    {
        id: 'coffee',
        ...iconMeta.coffee,
        Icon: AnimatedCoffeeIcon
    },
    {
        id: 'voice',
        ...iconMeta.voice,
        Icon: AnimatedVoiceIcon
    }
]
