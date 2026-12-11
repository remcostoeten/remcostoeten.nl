import { Caveat, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { V1Frame } from "@/v1/views/marketing/frame";
import "@/v1/v1.css";

const instrumentSans = Instrument_Sans({ subsets: ["latin"] });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"] });
const caveat = Caveat({ subsets: ["latin"], weight: ["500", "600"], preload: false });
const fonts = `body{--font-instrument-sans:${instrumentSans.style.fontFamily};--font-jetbrains-mono:${jetbrainsMono.style.fontFamily};--font-caveat:${caveat.style.fontFamily}}`;

type Props = {
  children: React.ReactNode;
};

export default function V1Layout({ children }: Props) {
  return <V1Frame fonts={fonts}>{children}</V1Frame>;
}
