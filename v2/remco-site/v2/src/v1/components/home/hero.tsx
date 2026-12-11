import Image from "next/image";
import { siteTitle } from "@/v1/core/config/site";
import { Fragment } from "react";
import { AvatarOrbit } from "./avatar-orbit";
import { jobTitle, yearsOfExperience } from "@/v1/core/config/site";

type IntroContent = {
  name: string;
  role: string;
  bio: string;
};

const intro: IntroContent = {
  name: "Remco Stoeten",
  role: jobTitle,
  bio: `Dutch software engineer focused on front-end development with a background in *graphic design*. **${yearsOfExperience} years** of experience across e-commerce, SaaS, government, and e-learning projects.`,
};

function renderBio(bio: string) {
  return bio.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4)
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2)
      return <em key={index}>{part.slice(1, -1)}</em>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function Intro() {
  return (
    <header className="px-4 md:px-5">
      <div className="flex items-start gap-4 mb-4">
        <div suppressHydrationWarning className="relative shrink-0">
          <Image
            src="/v1-assets/images/remco-stoeten.webp"
            alt={siteTitle}
            width={224}
            height={224}
            sizes="56px"
            priority
            className="w-14 h-14 rounded-full border-2 border-border/50 shadow-sm"
          />
          <AvatarOrbit />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{intro.name}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{intro.role}</p>
        </div>
      </div>

      <div className="max-w-none">
        <p className="text-sm text-muted-foreground/80 leading-relaxed font-mono tracking-tight">
          {renderBio(intro.bio)}
        </p>
      </div>
    </header>
  );
}
