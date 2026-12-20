import { getImageProps } from 'next/image'

import type { ProjectScene } from '../data/projects-data'

type Props = {
    scene: ProjectScene
}

const windowClass = 'absolute inset-0 size-full object-cover object-top'

export function ProjectStage({ scene }: Props) {
    const shared = {
        alt: '',
        height: scene.height,
        quality: 75,
        sizes: '(max-width: 639px) calc(100vw - 50px), 622px',
        width: scene.width
    }
    const { props: dark } = getImageProps({ ...shared, src: scene.dark })
    const { props: light } = getImageProps({ ...shared, src: scene.light })

    return (
        <div className='relative aspect-[1600/1043] overflow-clip rounded-md border border-(--color-border-subtle) transition-colors duration-150 group-hover/project:border-foreground/30'>
            <img {...dark} alt={scene.alt} className={windowClass} />
            <img
                {...light}
                alt=''
                className={`${windowClass} pj-light [animation-timeline:view()]`}
            />
        </div>
    )
}
