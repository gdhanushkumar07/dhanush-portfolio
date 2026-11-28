import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Starfield } from "@/components/site/Hero";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="grain relative isolate grid min-h-[100svh] place-items-center overflow-hidden px-6 text-center">
      <Starfield seed="lost" count={80} className="-z-10" />
      <div>
        <Compass className="mx-auto size-10 text-amber [animation:spin-slow_30s_linear_infinite]" strokeWidth={1.2} />
        <p className="eyebrow mt-8">Error 404</p>
        <h1 className="display mt-4 text-[clamp(3rem,10vw,6.5rem)] text-ivory">Off the map.</h1>
        <p className="mx-auto mt-4 max-w-md text-mist">This page doesn&apos;t exist, or it moved. The way home is right here.</p>
        <Link href="/" className="mt-10 inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3 text-sm font-medium text-night hover:bg-amber-bright">
          <ArrowLeft className="size-4" /> Back to the portfolio
        </Link>
      </div>
    </main>
  );
}
