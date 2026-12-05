import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PublicLayout } from "@/components/public/PublicLayout";

const PRINCIPLES = [
  {
    title: "Continuity First",
    body: "Working progress should survive ordinary interruptions.",
  },
  {
    title: "Context Matters",
    body: "The state behind the work is as important as the work itself.",
  },
  {
    title: "Local Resilience",
    body: "Connectivity should not be the only condition for preserving supported work.",
  },
  {
    title: "User Control",
    body: "Access and restoration should remain transparent and controlled.",
  },
];

export function AboutPage() {
  return (
    <PublicLayout
      title="About SyncWave — Building Continuous Digital Workflows"
      description="Discover SyncWave's mission to make digital workflows more resilient, recoverable and continuous across devices."
    >
      <section className="px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-[1240px]">
          <p className="silver-glass-pill mb-5 inline-flex rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A4ABB5]">
            OUR STORY
          </p>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-[#F2F3F5] sm:text-5xl">
            The future of work shouldn&apos;t depend on one device.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A4ABB5]">
            Digital work has become increasingly dynamic. People move between applications, devices
            and locations throughout the day. Yet many digital experiences still treat interruptions
            as a reason to start again. SyncWave is built around a different idea: your work should
            remember its context.
          </p>
        </div>
      </section>

      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-[1240px] gap-6 lg:grid-cols-3">
          <div className="silver-glass rounded-2xl p-6">
            <h2 className="text-lg font-bold text-[#F2F3F5]">Losing context means losing momentum.</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A4ABB5]">
              A document can save your content, but it doesn&apos;t necessarily preserve the
              decisions, temporary changes and workflow steps that brought you there.
            </p>
          </div>
          <div className="silver-glass rounded-2xl p-6">
            <h2 className="text-lg font-bold text-[#F2F3F5]">
              Make every working session feel continuous.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A4ABB5]">
              Our mission is to make digital workflows more resilient by preserving meaningful
              working context and helping people continue where they left off.
            </p>
          </div>
          <div id="vision" className="silver-glass rounded-2xl p-6">
            <h2 className="text-lg font-bold text-[#F2F3F5]">
              A world where devices change, but progress continues.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A4ABB5]">
              We envision digital applications that restore more than a saved document —
              reconstructing relevant working context across sessions and devices.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-2xl font-bold text-[#F2F3F5]">Our Principles</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="silver-glass rounded-xl p-5">
                <h3 className="text-sm font-semibold text-[#F2F3F5]">{p.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A4ABB5]">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-[#F2F3F5]">
            Let&apos;s make interrupted work a thing of the past.
          </h2>
          <div className="mt-7">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 rounded-xl bg-[#C65A35] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
            >
              Explore SyncWave
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
