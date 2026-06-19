import { SiteHeader } from "@/components/site-header";
import { AnalyzePanel } from "@/components/analyze-panel";
import { RecentStrip } from "@/components/recent-strip";

const QUESTIONS = [
  "What is this document?",
  "Is it trustworthy?",
  "What could hurt me?",
  "What should I read before signing?",
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-6xl flex-col items-center px-5 pb-24 pt-16 md:pt-24">
        <div className="animate-fade-up text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60">
            <span className="h-1.5 w-1.5 rounded-full bg-safe" />
            Document Intelligence · powered by AI
          </div>
          <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl">
            Know what you're
            <br />
            <span className="text-accent">signing.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-base text-white/55 md:text-lg">
            Upload any PDF or paste a URL — a contract, lease, insurance policy,
            loan, or terms page. We tell you what could hurt you and what to
            read before you sign.
          </p>
        </div>

        <div className="mt-10 flex w-full flex-col items-center">
          <AnalyzePanel />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center text-xs text-white/40">
          {QUESTIONS.map((q) => (
            <span key={q} className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-accent" />
              {q}
            </span>
          ))}
        </div>

        <RecentStrip />

        <p className="mt-16 max-w-md text-center text-xs text-white/30">
          Scan My Terms provides AI-generated summaries for informational
          purposes only and does not constitute legal advice.
        </p>
      </main>
    </>
  );
}
