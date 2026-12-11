import { IconHoverInstaller } from "@/v1/components/animated-icons/icon-hover-installer";
import { Footer } from "@/v1/components/layout/footer";
import { VersionSwitch } from "@/v1/components/layout/version-switch";
import { AppProviders } from "@/v1/components/providers/providers";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  fonts: string;
};

/**
 * @name V1Frame
 * @description Wraps the old v1 homepage in its own page frame: the centred column, the v1 footer and the providers its animations need. The fonts string sets the v1 font variables on the body, so popovers rendered outside the frame use them too.
 * @example
 * <V1Frame fonts="body{--font-caveat:'Caveat'}">{children}</V1Frame>
 */
export function V1Frame({ children, fonts }: Props) {
  return (
    <div className="v1-root flex min-h-screen w-full flex-col overflow-x-clip bg-background font-sans text-foreground antialiased">
      <style dangerouslySetInnerHTML={{ __html: fonts }} />
      <AppProviders>
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-2xl grow border-x border-border/50 py-6 outline-none"
        >
          <div className="relative px-4 pb-4 md:px-5">
            <VersionSwitch />
          </div>
          {children}
        </main>
        <Footer />
      </AppProviders>
      <IconHoverInstaller />
    </div>
  );
}
