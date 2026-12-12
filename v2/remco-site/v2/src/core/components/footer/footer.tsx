import Link from "next/link";
import { ContactLink, ResumeLink } from "./footer-links";
import { FooterStage } from "./footer-stage";
import "./footer.css";

const pages = [
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/packages", label: "Packages" },
  { href: "/components", label: "Components" },
  { href: "/tools", label: "Tools" },
  { href: "https://github.com/remcostoeten", label: "GitHub" },
];

export function Footer() {
  return (
    <FooterStage>
      <span className="lm-links">
        <ContactLink />
        <ResumeLink />
        {pages.map((page) => (
          <Link href={page.href} key={page.href}>
            {page.label}
          </Link>
        ))}
      </span>
    </FooterStage>
  );
}
