import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Landscape, NightSky } from "@/components/site/Scene";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="grain relative isolate flex min-h-[100svh] flex-col items-center overflow-hidden px-6 text-center">
      <NightSky seed="lost" />
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center pb-[22vh]">
        <p className="mono text-amber">Error 404 · Position unknown</p>
        <h1 className="display mt-5 text-[clamp(3.2rem,10vw,6.8rem)] leading-none text-ivory">Off the map.</h1>
        <p className="mx-auto mt-5 max-w-md text-mist">This trail doesn&apos;t exist, or it has moved. The camp is still where you left it.</p>
        <Link href="/" className="mt-10 inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3 text-sm font-medium text-night transition-colors hover:bg-amber-bright">
          <ArrowLeft className="size-4" /> Return to base camp
        </Link>
      </div>
      <Landscape className="h-[clamp(180px,30vh,320px)]" />
    </main>
  );
}
