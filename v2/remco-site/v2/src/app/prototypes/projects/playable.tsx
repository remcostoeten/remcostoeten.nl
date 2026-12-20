import { projects } from '@/core/components/home/projects/data/projects-data'

import { Annotate } from './play-annotate'
import { Board } from './play-board'
import { Chart } from './play-chart'
import { Table } from './play-table'
import { Caption } from './shared'

const [skriuw, dora, spoar, kiekje] = projects
const toys = [
    { project: skriuw, Toy: Board, hint: 'Drag a card, or click it to move it on', wide: true },
    { project: dora, Toy: Table, hint: 'Filter, sort, or click a cell to edit it', wide: true },
    { project: spoar, Toy: Chart, hint: 'Move over the chart', wide: false },
    { project: kiekje, Toy: Annotate, hint: 'Draw on the code', wide: false }
]

export function Playable() {
    return (
        <div className='mb-12 grid grid-cols-2 gap-x-4 gap-y-10 max-sm:grid-cols-1'>
            {toys.map(({ project, Toy, hint, wide }) => (
                <article
                    className='flex min-w-0 flex-col data-wide:col-span-full'
                    data-wide={wide ? '' : undefined}
                    key={project.slug}
                >
                    <div className='overflow-clip rounded-md border border-(--color-border-subtle) bg-(--color-project-card-inner)'>
                        <Toy />
                    </div>
                    <p className='mt-2 mb-3 font-mono text-[10px] text-muted-foreground'>{hint}</p>
                    <Caption narrow={!wide} project={project} />
                </article>
            ))}
        </div>
    )
}
