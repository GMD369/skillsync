import { Compass, Home } from "lucide-react";
import Button from "@/components/ui/Button";

// Shown for any URL that does not exist (BUG-06: before, Next.js showed its default black
// "404" screen, which did not match the app and had no way back).
export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-16">
      <section className="skeu-card p-8 text-center">
        <div className="skeu-appicon mx-auto grid h-14 w-14 place-items-center text-white">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="skeu-emboss mt-4 text-sm font-bold uppercase tracking-wide text-[#8d8577]">Error 404</p>
        <h1 className="skeu-emboss mt-1 text-2xl font-extrabold text-[#2a2733]">Page not found</h1>
        <p className="skeu-emboss mt-2 text-sm text-[#6b6476]">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button href="/"><Home className="h-4 w-4" aria-hidden="true" /> Home</Button>
          <Button href="/dashboard" variant="secondary">Go to dashboard</Button>
        </div>
      </section>
    </main>
  );
}
