import { projects, type Project } from '@/core/components/home/projects/data/projects-data'

import { Badge, Links, ProjectImage, Stack } from './shared'

type Props = {
    project: Project
    className: string
    crop: string
    mode?: 'dark' | 'light'
    full?: boolean
}

const tileClass =
    'relative overflow-clip rounded-md border border-(--color-border-subtle) bg-(--color-project-card-inner)'

function Crop({ project, className, crop, mode, full }: Props) {
    return (
        <div className={`${tileClass} group/crop ${className}`}>
            <ProjectImage
                className={`absolute top-0 left-0 h-auto w-full max-w-none origin-top-left transition-transform duration-300 ease-(--ease-out-quint) ${crop} ${
                    full ? '[@media(hover:hover)]:group-hover/crop:transform-none' : ''
                }`}
                mode={mode}
                project={project}
                sizes='900px'
            />
        </div>
    )
}

function Text({ project, narrow }: { project: Project; narrow?: boolean }) {
    return (
        <div
            className={`grid gap-x-3 gap-y-3 pt-1 pb-8 max-sm:col-span-6 max-sm:grid-cols-1 ${
                narrow ? 'col-span-3' : 'col-span-6 grid-cols-3'
            }`}
        >
            <div className={narrow ? '' : 'col-span-2 max-sm:col-span-1'}>
                <h3 className='flex items-center gap-2 font-serif text-[22px]/7 font-light tracking-[-0.01em]'>
                    {project.title}
                    <Badge>{project.badge}</Badge>
                </h3>
                <p className='mt-1 text-[13px]/5 text-pretty text-muted-foreground'>
                    {project.description}
                </p>
            </div>
            <div className='flex flex-col gap-2 sm:mt-auto'>
                <Stack project={project} />
                <Links project={project} />
            </div>
        </div>
    )
}

const [skriuw, dora, spoar, kiekje] = projects
const large = 'col-span-4 aspect-[1600/1043] max-sm:col-span-6'
const small = 'col-span-2 max-sm:hidden'
const half = 'col-span-3 aspect-[4/3] max-sm:col-span-6'

export function Detail() {
    return (
        <div className='mb-4 grid grid-cols-6 gap-3'>
            <Crop
                className={large}
                crop='[transform:scale(1.95)_translate(-14%,-31.5%)]'
                full
                mode='dark'
                project={skriuw}
            />
            <Crop
                className={small}
                crop='[transform:scale(3.9)_translate(-66.4%,-31.4%)]'
                mode='light'
                project={skriuw}
            />
            <Text project={skriuw} />
            <Crop
                className={small}
                crop='[transform:scale(4.2)_translate(-6.2%,-15.8%)]'
                mode='light'
                project={dora}
            />
            <Crop
                className={large}
                crop='[transform:scale(1.9)_translate(-30%,-11%)]'
                full
                mode='dark'
                project={dora}
            />
            <Text project={dora} />
            <Crop
                className={half}
                crop='[transform:scale(2)_translate(-48%,-40%)]'
                full
                project={spoar}
            />
            <Crop
                className={`${half} max-sm:order-1`}
                crop='[transform:scale(2)_translate(-11%,-38%)]'
                full
                project={kiekje}
            />
            <Text narrow project={spoar} />
            <div className='col-span-3 max-sm:order-2 max-sm:col-span-6'>
                <Text narrow project={kiekje} />
            </div>
        </div>
    )
}
