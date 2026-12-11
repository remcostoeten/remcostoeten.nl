"use client";

import { useEffect, useMemo, useState } from "react";
import { FileUser, GitCommit } from "lucide-react";
import { Github, Linkedin, Twitter } from "@/v1/components/ui/brand-icons";
import { AnimatedCopyIcon } from "@/v1/components/animated-icons/icons/copy";
import { AnimatedCheckIcon } from "@/v1/components/animated-icons/icons/check";
import Link from "@/v1/components/ui/hard-link";
import { latestCommit } from "@/v1/data/activity";
import { AnimatedNumber } from "../ui/effects/animated-number";
import { CurrentYear } from "@/v1/components/ui/current-year";
import { contactEmail } from "@/v1/core/config/site";

export function Footer() {
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const email = contactEmail;
  const displayEmail = "stoetenremco [dot] rs [at] gmail [dot] com";

  useEffect(() => setNow(Date.now()), []);

  const relativeTimeInfo = useMemo(() => {
    if (now === null) return null;
    const date = new Date(latestCommit.date);
    const diffMs = now - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return { value: diffMins, unit: diffMins === 1 ? "min" : "mins" };
    if (diffHours < 24) return { value: diffHours, unit: diffHours === 1 ? "hr" : "hrs" };
    return { value: diffDays, unit: diffDays === 1 ? "day" : "days" };
  }, [now]);

  const copyEmail = async () => {
    await navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const socialLinks = [
    {
      name: "GitHub",
      href: "https://github.com/remcostoeten",
      icon: Github,
    },
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/remco-stoeten/",
      icon: Linkedin,
    },
    { name: "X", href: "https://x.com/remcostoeten", icon: Twitter },
  ];

  return (
    <footer className="border-t border-border/50 bg-background">
      <div className="py-8 md:py-12 max-w-2xl mx-auto w-full border-x border-border/50 px-4 md:px-5">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <Link
            href="/v1"
            className="rounded-sm text-lg font-semibold tracking-tight transition-[opacity,background-color] hover:opacity-70 focus-visible:outline-none focus-visible:bg-muted"
          >
            remcostoeten
            <span className="text-primary">.</span>nl
          </Link>

          <div className="flex items-center gap-4">
            <a
              href="#"
              onClick={(event) => {
                event.preventDefault();
                location.href = `mailto:${email}`;
              }}
              className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium rounded-sm focus-visible:outline-none focus-visible:bg-muted focus-visible:text-foreground"
            >
              Contact
            </a>

            <span className="text-border">|</span>

            <a
              href="/remco-stoeten-frontend-engineer-resume.pdf"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:bg-muted focus-visible:text-foreground"
            >
              <FileUser className="w-4 h-4" />
              <span>Resume</span>
            </a>

            <span className="text-border">|</span>

            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:bg-muted focus-visible:text-foreground"
                  aria-label={social.name}
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 mb-6 flex flex-col items-start gap-2">
          <button
            onClick={copyEmail}
            className="inline-flex items-center gap-2 text-left text-sm text-muted-foreground hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:bg-muted focus-visible:text-foreground"
          >
            {copied ? (
              <>
                <AnimatedCheckIcon className="w-3.5 h-3.5 shrink-0 text-green-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <AnimatedCopyIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{displayEmail}</span>
              </>
            )}
          </button>
          {relativeTimeInfo && (
            <a
              href={latestCommit.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex max-w-full items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:bg-muted focus-visible:text-foreground"
            >
              <GitCommit className="w-3 h-3 shrink-0" />
              <span className="shrink-0 whitespace-nowrap">
                Updated{" "}
                <AnimatedNumber
                  value={relativeTimeInfo.value}
                  duration={600}
                  initialProgress={0}
                  className="text-foreground"
                />{" "}
                {relativeTimeInfo.unit} ago
              </span>
              <span className="min-w-0 truncate text-muted-foreground/80 group-hover:text-foreground group-focus-visible:text-foreground transition-colors">
                · {latestCommit.message}
              </span>
            </a>
          )}
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-border/30 text-xs text-muted-foreground">
          <p>
            © <CurrentYear /> Remco Stoeten
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/about"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:bg-muted focus-visible:text-foreground"
            >
              About
            </Link>
            <Link
              href="/tools"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:bg-muted focus-visible:text-foreground"
            >
              Tools
            </Link>
            <Link
              href="/privacy"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:bg-muted focus-visible:text-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:bg-muted focus-visible:text-foreground"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
