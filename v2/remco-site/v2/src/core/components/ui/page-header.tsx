import Link from "next/link";
import { IntentLink } from "./intent-link";

type Crumb = {
  href: `/${string}`;
  label: string;
};

type Props = {
  title: string;
  lead?: React.ReactNode;
  meta?: React.ReactNode;
  trail?: readonly Crumb[];
};

/**
 * @name PageHeader
 * @description Top section of a subpage: breadcrumb back to home, serif title, optional meta and lead.
 * @example <PageHeader title="Blog" lead="Notes on building software." trail={[{ href: "/blog", label: "Blog" }]} />
 */
export function PageHeader({ title, lead, meta, trail = [] }: Props) {
  return (
    <header className="ps-sec" data-shown="">
      <nav aria-label="Breadcrumb" className="px-6 pt-6">
        <ol className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          <li>
            <Link className="ps-crumb" href="/">
              Home
            </Link>
          </li>
          {trail.map((crumb, index) => (
            <li className="flex items-center gap-1.5" key={crumb.href}>
              <span aria-hidden="true">/</span>
              {index === trail.length - 1 ? (
                <span aria-current="page" className="text-foreground">
                  {crumb.label}
                </span>
              ) : (
                <IntentLink className="ps-crumb" href={crumb.href}>
                  {crumb.label}
                </IntentLink>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <div className="ps-head">
        <h1 className="font-reckless text-[28px] leading-9 font-light tracking-[-0.01em] text-balance">
          {title}
        </h1>
        {meta ? <span className="ps-meta">{meta}</span> : null}
      </div>
      {lead ? (
        <div className="px-6 pt-5">
          <p className="ps-lead">{lead}</p>
        </div>
      ) : null}
    </header>
  );
}
