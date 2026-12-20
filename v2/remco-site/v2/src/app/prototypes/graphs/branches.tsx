import { GitGraph } from '@/core/components/home/projects/components/git-graph'
import { layoutGraph } from '@/core/components/home/projects/utils/git-graph-layout'

import { Cards, Lead } from './shell'

export function Branches() {
    return (
        <>
            <Lead>
                Each graph shows the latest merged pull requests:{' '}
                <span className='text-sky-600 dark:text-sky-300'>blue</span> adds a feature,{' '}
                <span className='text-orange-600 dark:text-orange-400'>orange</span> fixes or speeds
                something up, and a diamond is a release.
            </Lead>
            <Cards>
                {({ project, data }) => (
                    <GitGraph graph={layoutGraph(data)} repo={data.repo} title={project.title} />
                )}
            </Cards>
        </>
    )
}
