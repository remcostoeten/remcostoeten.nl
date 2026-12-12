import { Geist } from "next/font/google";
import { requirePackage } from "@/core/components/packages/data";
import "@/core/components/packages/packages.css";
import { EmptyStatesWall } from "@/core/components/packages/showcases/empty-states/wall";

type Props = {
  children: React.ReactNode;
};

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", preload: false });

const installs = {
  react: requirePackage("empty-states").install,
  gpui: requirePackage("gpui-empty-states").install,
};

export default function EmptyStatesLayout({ children }: Props) {
  return (
    <>
      <div className={geist.variable}>
        <EmptyStatesWall installs={installs} />
      </div>
      {children}
    </>
  );
}
