import { getNpmPackage, getWeeklyDownloads, type DeveloperPackage } from '../data/packages'
import { PackageCard } from './package-card'

type Props = {
    packages: readonly DeveloperPackage[]
}

export async function PackagesList({ packages }: Props) {
    const [manifests, downloads] = await Promise.all([
        Promise.all(packages.map((pkg) => (pkg.npmUrl ? getNpmPackage(pkg.packageName) : null))),
        Promise.all(
            packages.map((pkg) => (pkg.npmUrl ? getWeeklyDownloads(pkg.packageName) : null))
        )
    ])

    return (
        <div className='pk-grid'>
            {packages.map((pkg, index) => (
                <PackageCard
                    downloads={downloads[index] ?? null}
                    key={pkg.slug}
                    pkg={pkg}
                    version={manifests[index]?.version ?? null}
                />
            ))}
        </div>
    )
}
