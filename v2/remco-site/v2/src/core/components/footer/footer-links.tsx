"use client";

import { site } from "@/core/configs/site-config";
import { setResumeView } from "@/core/state/resume-view";

export function ContactLink() {
  return (
    <a
      href="#"
      onClick={(event) => {
        event.preventDefault();
        location.href = `mailto:${[site.email.user, site.email.domain].join("@")}`;
      }}
    >
      Contact
    </a>
  );
}

export function ResumeLink() {
  return (
    <a
      href="#experience"
      onClick={(event) => {
        event.preventDefault();
        setResumeView("cv");
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        document
          .getElementById("experience")
          ?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
      }}
    >
      Resume
    </a>
  );
}
