import { developerPackages, getNpmPackage, getWeeklyDownloads } from "../data";
import { PackageCard } from "./package-card";

export async function PackagesList() {
  const [manifests, downloads] = await Promise.all([
    Promise.all(
      developerPackages.map((pkg) => (pkg.npmUrl ? getNpmPackage(pkg.packageName) : null)),
    ),
    Promise.all(
      developerPackages.map((pkg) => (pkg.npmUrl ? getWeeklyDownloads(pkg.packageName) : null)),
    ),
  ]);

  return (
    <div className="pk-grid">
      {developerPackages.map((pkg, index) => (
        <PackageCard
          downloads={downloads[index] ?? null}
          key={pkg.slug}
          pkg={pkg}
          version={manifests[index]?.version ?? null}
        />
      ))}
    </div>
  );
}
