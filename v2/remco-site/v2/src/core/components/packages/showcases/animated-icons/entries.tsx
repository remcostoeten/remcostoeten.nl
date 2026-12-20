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

export type IconEntry = {
    id: string
    name: string
    summary: string
    hugeicon?: string
    component: string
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
        name: 'Check',
        summary: 'Gap runs from tail to tip',
        hugeicon: 'tick-02',
        component: 'AnimatedCheckIcon',
        Icon: AnimatedCheckIcon
    },
    {
        id: 'plus',
        name: 'Plus',
        summary: 'Cross makes a quarter turn',
        hugeicon: 'add-01',
        component: 'AnimatedPlusIcon',
        Icon: AnimatedPlusIcon
    },
    {
        id: 'search',
        name: 'Search',
        summary: 'Reflection runs round the glass',
        hugeicon: 'search-01',
        component: 'AnimatedSearchIcon',
        Icon: AnimatedSearchIcon
    },
    {
        id: 'trash',
        name: 'Trash',
        summary: 'Lid lifts, slots shorten',
        hugeicon: 'delete-02',
        component: 'AnimatedTrashIcon',
        Icon: AnimatedTrashIcon
    },
    {
        id: 'bell',
        name: 'Bell',
        summary: 'Body rings, clapper lags',
        hugeicon: 'notification-01',
        component: 'AnimatedBellIcon',
        Icon: AnimatedBellIcon,
        state: {
            label: 'Notification',
            prop: 'hasNotification',
            render: (on, props) => <AnimatedBellIcon hasNotification={on} {...props} />
        }
    },
    {
        id: 'settings',
        name: 'Settings',
        summary: 'Knobs slide past each other',
        hugeicon: 'settings-04',
        component: 'AnimatedSettingsIcon',
        Icon: AnimatedSettingsIcon
    },
    {
        id: 'calendar',
        name: 'Calendar',
        summary: 'Rings hop, days pop',
        hugeicon: 'calendar-03',
        component: 'AnimatedCalendarIcon',
        Icon: AnimatedCalendarIcon
    },
    {
        id: 'roadmap',
        name: 'Roadmap',
        summary: 'Bars slide along the axis',
        hugeicon: 'gantt-chart',
        component: 'AnimatedRoadmapIcon',
        Icon: AnimatedRoadmapIcon
    },
    {
        id: 'star',
        name: 'Star',
        summary: 'Shoots off with a trail',
        hugeicon: 'star',
        component: 'AnimatedStarIcon',
        Icon: AnimatedStarIcon,
        state: {
            label: 'Filled',
            prop: 'filled',
            render: (on, props) => <AnimatedStarIcon filled={on} {...props} />
        }
    },
    {
        id: 'inbox',
        name: 'Inbox',
        summary: 'Tray dips, box gives',
        hugeicon: 'inbox',
        component: 'AnimatedInboxIcon',
        Icon: AnimatedInboxIcon
    },
    {
        id: 'arrow-right',
        name: 'Arrow right',
        summary: 'Head pushes, shaft stretches',
        hugeicon: 'arrow-right-02',
        component: 'AnimatedArrowRightIcon',
        Icon: AnimatedArrowRightIcon
    },
    {
        id: 'copy',
        name: 'Copy',
        summary: 'Sheets close into one, a copy slides off',
        hugeicon: 'copy-01',
        component: 'AnimatedCopyIcon',
        Icon: AnimatedCopyIcon
    },
    {
        id: 'filter',
        name: 'Filter',
        summary: 'Knobs slide along tracks',
        hugeicon: 'filter-horizontal',
        component: 'AnimatedFilterIcon',
        Icon: AnimatedFilterIcon
    },
    {
        id: 'close',
        name: 'Close',
        summary: 'Each stroke is struck again',
        hugeicon: 'cancel-01',
        component: 'AnimatedCloseIcon',
        Icon: AnimatedCloseIcon
    },
    {
        id: 'more',
        name: 'More',
        summary: 'First dot jumps to the back',
        hugeicon: 'more-horizontal',
        component: 'AnimatedMoreIcon',
        Icon: AnimatedMoreIcon
    },
    {
        id: 'edit',
        name: 'Edit',
        summary: 'Pencil scribbles',
        hugeicon: 'pencil-edit-02',
        component: 'AnimatedEditIcon',
        Icon: AnimatedEditIcon
    },
    {
        id: 'user',
        name: 'User',
        summary: 'Leans over to look',
        hugeicon: 'user',
        component: 'AnimatedUserIcon',
        Icon: AnimatedUserIcon
    },
    {
        id: 'archive',
        name: 'Archive',
        summary: 'Lid opens on its back hinge',
        hugeicon: 'archive-02',
        component: 'AnimatedArchiveIcon',
        Icon: AnimatedArchiveIcon
    },
    {
        id: 'tag',
        name: 'Tag',
        summary: 'Swings on its hole',
        hugeicon: 'tag-01',
        component: 'AnimatedTagIcon',
        Icon: AnimatedTagIcon
    },
    {
        id: 'link',
        name: 'Link',
        summary: 'Openings run round both links',
        hugeicon: 'link-01',
        component: 'AnimatedLinkIcon',
        Icon: AnimatedLinkIcon
    },
    {
        id: 'clock',
        name: 'Clock',
        summary: 'Hands run a full round',
        hugeicon: 'clock-01',
        component: 'AnimatedClockIcon',
        Icon: AnimatedClockIcon
    },
    {
        id: 'flag',
        name: 'Flag',
        summary: 'Cloth waves from the pole',
        hugeicon: 'flag-02',
        component: 'AnimatedFlagIcon',
        Icon: AnimatedFlagIcon
    },
    {
        id: 'comment',
        name: 'Comment',
        summary: 'Bubble pops, dots type',
        hugeicon: 'bubble-chat',
        component: 'AnimatedCommentIcon',
        Icon: AnimatedCommentIcon
    },
    {
        id: 'attachment',
        name: 'Attachment',
        summary: 'Clip dangles from its top bend',
        hugeicon: 'attachment-01',
        component: 'AnimatedAttachmentIcon',
        Icon: AnimatedAttachmentIcon
    },
    {
        id: 'refresh',
        name: 'Refresh',
        summary: 'Loop half-turns',
        hugeicon: 'reload',
        component: 'AnimatedRefreshIcon',
        Icon: AnimatedRefreshIcon
    },
    {
        id: 'check-circle',
        name: 'Check circle',
        summary: 'Ring redraws clockwise, tick follows',
        hugeicon: 'checkmark-circle-02',
        component: 'AnimatedCheckCircleIcon',
        Icon: AnimatedCheckCircleIcon
    },
    {
        id: 'info',
        name: 'Info',
        summary: 'Bar stretches, dot hops after',
        hugeicon: 'information-circle',
        component: 'AnimatedInfoIcon',
        Icon: AnimatedInfoIcon
    },
    {
        id: 'warning',
        name: 'Warning',
        summary: 'Triangle wobbles',
        hugeicon: 'alert-02',
        component: 'AnimatedAlertIcon',
        Icon: AnimatedAlertIcon
    },
    {
        id: 'error',
        name: 'Error',
        summary: 'Ring sends out two waves',
        hugeicon: 'alert-circle',
        component: 'AnimatedAlertCircleIcon',
        Icon: AnimatedAlertCircleIcon
    },
    {
        id: 'loading',
        name: 'Loading',
        summary: 'Always ticks round',
        hugeicon: 'loading-03',
        component: 'AnimatedLoadingIcon',
        Icon: AnimatedLoadingIcon
    },
    {
        id: 'list',
        name: 'List',
        summary: 'Lines are written again, one by one',
        hugeicon: 'left-to-right-list-bullet',
        component: 'AnimatedListIcon',
        Icon: AnimatedListIcon
    },
    {
        id: 'board',
        name: 'Board',
        summary: 'Columns lift in turn',
        hugeicon: 'kanban',
        component: 'AnimatedBoardIcon',
        Icon: AnimatedBoardIcon
    },
    {
        id: 'dashboard',
        name: 'Dashboard',
        summary: 'Tiles trade heights',
        hugeicon: 'dashboard-square-01',
        component: 'AnimatedDashboardIcon',
        Icon: AnimatedDashboardIcon
    },
    {
        id: 'project',
        name: 'Project',
        summary: 'Flap swings open',
        hugeicon: 'folder-02',
        component: 'AnimatedProjectIcon',
        Icon: AnimatedProjectIcon
    },
    {
        id: 'layers',
        name: 'Layers',
        summary: 'Gap runs along each layer',
        hugeicon: 'layers-01',
        component: 'AnimatedLayersIcon',
        Icon: AnimatedLayersIcon
    },
    {
        id: 'sidebar',
        name: 'Sidebar',
        summary: 'Rail slides out and back',
        hugeicon: 'sidebar-left',
        component: 'AnimatedSidebarIcon',
        Icon: AnimatedSidebarIcon
    },
    {
        id: 'detail-panel',
        name: 'Detail panel',
        summary: 'Rail slides out and back',
        hugeicon: 'sidebar-right',
        component: 'AnimatedDetailPanelIcon',
        Icon: AnimatedDetailPanelIcon
    },
    {
        id: 'lock',
        name: 'Lock',
        summary: 'Keyhole turns, shackle swings open',
        hugeicon: 'square-lock-02',
        component: 'AnimatedLockIcon',
        Icon: AnimatedLockIcon
    },
    {
        id: 'mail',
        name: 'Mail',
        summary: 'Flap flips open, then shuts',
        hugeicon: 'mail-01',
        component: 'AnimatedMailIcon',
        Icon: AnimatedMailIcon
    },
    {
        id: 'key',
        name: 'Key',
        summary: 'Turns on its shaft',
        hugeicon: 'key-01',
        component: 'AnimatedKeyIcon',
        Icon: AnimatedKeyIcon
    },
    {
        id: 'monitor',
        name: 'Monitor',
        summary: 'Screen breathes, stand dips',
        hugeicon: 'computer',
        component: 'AnimatedMonitorIcon',
        Icon: AnimatedMonitorIcon
    },
    {
        id: 'shield',
        name: 'Shield',
        summary: 'Gap runs along the pulse line',
        hugeicon: 'shield-01',
        component: 'AnimatedShieldIcon',
        Icon: AnimatedShieldIcon
    },
    {
        id: 'contrast',
        name: 'Contrast',
        summary: 'Goes through the phases of the moon',
        hugeicon: 'contrast',
        component: 'AnimatedContrastIcon',
        Icon: AnimatedContrastIcon
    },
    {
        id: 'download',
        name: 'Download',
        summary: 'Arrow drops into the tray',
        hugeicon: 'download-04',
        component: 'AnimatedDownloadIcon',
        Icon: AnimatedDownloadIcon
    },
    {
        id: 'heart',
        name: 'Heart',
        summary: 'Fills up and drains',
        hugeicon: 'favourite',
        component: 'AnimatedHeartIcon',
        Icon: AnimatedHeartIcon,
        state: {
            label: 'Filled',
            prop: 'filled',
            render: (on, props) => <AnimatedHeartIcon filled={on} {...props} />
        }
    },
    {
        id: 'home',
        name: 'Home',
        summary: 'Folds flat and pops up',
        component: 'AnimatedHomeIcon',
        Icon: AnimatedHomeIcon
    },
    {
        id: 'eye',
        name: 'Eye',
        summary: 'Looks left, then right',
        component: 'AnimatedEyeIcon',
        Icon: AnimatedEyeIcon,
        state: {
            label: 'Off',
            prop: 'off',
            render: (on, props) => <AnimatedEyeIcon off={on} {...props} />
        }
    },
    {
        id: 'theme',
        name: 'Theme',
        summary: 'Sun swallows its rays and turns into a moon',
        component: 'AnimatedThemeIcon',
        Icon: AnimatedThemeIcon,
        state: {
            label: 'Dark',
            prop: 'dark',
            render: (on, props) => <AnimatedThemeIcon dark={on} {...props} />
        }
    },
    {
        id: 'send',
        name: 'Send',
        summary: 'Plane does a barrel roll',
        component: 'AnimatedSendIcon',
        Icon: AnimatedSendIcon
    },
    {
        id: 'database',
        name: 'Database',
        summary: 'Every row sinks one level',
        component: 'AnimatedDatabaseIcon',
        Icon: AnimatedDatabaseIcon
    },
    {
        id: 'terminal',
        name: 'Terminal',
        summary: 'Scrolls up and types the next line',
        component: 'AnimatedTerminalIcon',
        Icon: AnimatedTerminalIcon
    },
    {
        id: 'globe',
        name: 'Globe',
        summary: 'Meridian turns round the globe',
        component: 'AnimatedGlobeIcon',
        Icon: AnimatedGlobeIcon
    },
    {
        id: 'volume',
        name: 'Volume',
        summary: 'Each wave moves out one place',
        component: 'AnimatedVolumeIcon',
        Icon: AnimatedVolumeIcon,
        state: {
            label: 'Muted',
            prop: 'muted',
            render: (on, props) => <AnimatedVolumeIcon muted={on} {...props} />
        }
    },
    {
        id: 'upload',
        name: 'Upload',
        summary: 'Pulls the tray back and shoots up',
        component: 'AnimatedUploadIcon',
        Icon: AnimatedUploadIcon
    },
    {
        id: 'git-branch',
        name: 'Git branch',
        summary: 'Commit travels up the branch',
        component: 'AnimatedGitBranchIcon',
        Icon: AnimatedGitBranchIcon
    },
    {
        id: 'credit-card',
        name: 'Credit card',
        summary: 'Short line runs out like a card number',
        component: 'AnimatedCreditCardIcon',
        Icon: AnimatedCreditCardIcon
    },
    {
        id: 'hourglass',
        name: 'Hourglass',
        summary: 'Flips over and runs out',
        component: 'AnimatedHourglassIcon',
        Icon: AnimatedHourglassIcon
    },
    {
        id: 'aperture',
        name: 'Aperture',
        summary: 'Six blades close and open',
        component: 'AnimatedApertureIcon',
        Icon: AnimatedApertureIcon
    },
    {
        id: 'command',
        name: 'Command',
        summary: 'Two gaps run through the loops',
        component: 'AnimatedCommandIcon',
        Icon: AnimatedCommandIcon
    },
    {
        id: 'image',
        name: 'Image',
        summary: 'Sun sets and rises again',
        component: 'AnimatedImageIcon',
        Icon: AnimatedImageIcon
    },
    {
        id: 'bookmark',
        name: 'Bookmark',
        summary: 'Ribbon pulls up a little and drops',
        component: 'AnimatedBookmarkIcon',
        Icon: AnimatedBookmarkIcon,
        state: {
            label: 'Saved',
            prop: 'saved',
            render: (on, props) => <AnimatedBookmarkIcon saved={on} {...props} />
        }
    },
    {
        id: 'planet',
        name: 'Planet',
        summary: 'Moon runs round the ring and behind the planet',
        component: 'AnimatedPlanetIcon',
        Icon: AnimatedPlanetIcon
    },
    {
        id: 'waves',
        name: 'Waves',
        summary: 'Every line rolls on one wave',
        component: 'AnimatedWavesIcon',
        Icon: AnimatedWavesIcon
    },
    {
        id: 'cradle',
        name: 'Cradle',
        summary: 'One ball swings out, the far one answers',
        component: 'AnimatedCradleIcon',
        Icon: AnimatedCradleIcon
    },
    {
        id: 'toggle',
        name: 'Toggle',
        summary: 'Knob reaches for the other side',
        component: 'AnimatedToggleIcon',
        Icon: AnimatedToggleIcon,
        state: {
            label: 'On',
            prop: 'on',
            render: (on, props) => <AnimatedToggleIcon on={on} {...props} />
        }
    },
    {
        id: 'flask',
        name: 'Flask',
        summary: 'Bubbles rise out of the neck',
        component: 'AnimatedFlaskIcon',
        Icon: AnimatedFlaskIcon
    },
    {
        id: 'route',
        name: 'Route',
        summary: 'Dots travel from start to finish',
        component: 'AnimatedRouteIcon',
        Icon: AnimatedRouteIcon
    },
    {
        id: 'fingerprint',
        name: 'Fingerprint',
        summary: 'Ridges are read from the core outwards',
        component: 'AnimatedFingerprintIcon',
        Icon: AnimatedFingerprintIcon
    },
    {
        id: 'compass',
        name: 'Compass',
        summary: 'Needle spins round and settles',
        component: 'AnimatedCompassIcon',
        Icon: AnimatedCompassIcon
    },
    {
        id: 'coffee',
        name: 'Coffee',
        summary: 'Steam rises and fades',
        component: 'AnimatedCoffeeIcon',
        Icon: AnimatedCoffeeIcon
    },
    {
        id: 'voice',
        name: 'Voice',
        summary: 'A wave runs through the bars',
        component: 'AnimatedVoiceIcon',
        Icon: AnimatedVoiceIcon
    }
]
