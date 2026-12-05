import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Database,
  GitMerge,
  History,
  Laptop,
  Layers,
  Lock,
  RefreshCw,
  ShieldCheck,
  Tablet,
  WifiOff,
} from "lucide-react";
import { PublicLayout } from "@/components/public/PublicLayout";

const CAPABILITY_STRIP = [
  { icon: Database, label: "Local-First Persistence" },
  { icon: Laptop, label: "Cross-Device Continuity" },
  { icon: Layers, label: "Workflow Context" },
  { icon: RefreshCw, label: "Controlled Synchronization" },
];

const PROBLEM_CARDS = [
  {
    num: "01",
    title: "Interrupted Sessions",
    body: "Unexpected shutdowns, browser crashes and connectivity problems can interrupt hours of focused work.",
  },
  {
    num: "02",
    title: "Switching Devices",
    body: "Moving between a laptop, desktop or tablet can mean reopening everything and rebuilding your working environment.",
  },
  {
    num: "03",
    title: "Forgotten Context",
    body: "Your document might survive, but your selected components, temporary calculations, unfinished drafts and workflow stage may not.",
  },
];

const SOLUTION_PILLARS = [
  {
    title: "Remember",
    body: "Preserve supported workspace context, selections, drafts and progress.",
  },
  {
    title: "Connect",
    body: "Keep local changes safe and synchronize through authenticated cloud operations.",
  },
  {
    title: "Resume",
    body: "Reconstruct your previous working session on another device.",
  },
];

const HOW_IT_WORKS = [
  {
    num: "01",
    title: "Capture",
    body: "Capture the meaningful details of your working session, including workspace information, selected components and unfinished changes.",
  },
  {
    num: "02",
    title: "Synchronize",
    body: "Save locally first. Synchronize with the cloud when connectivity is available, while preserving pending changes.",
  },
  {
    num: "03",
    title: "Restore",
    body: "Return to your workspace on another device and reconstruct the supported working context.",
  },
];

const FEATURE_HIGHLIGHTS = [
  {
    icon: Layers,
    title: "Context Awareness",
    body: "Remember the state behind your workspace, not just its saved content.",
  },
  {
    icon: Laptop,
    title: "Cross-Device Recovery",
    body: "Continue your unfinished workflows across independently authenticated devices.",
  },
  {
    icon: WifiOff,
    title: "Offline Continuity",
    body: "Preserve supported changes locally and synchronize when connectivity returns.",
  },
  {
    icon: Activity,
    title: "Intelligent Restoration",
    body: "Reconstruct workflow stages, selected components and relevant interface state.",
  },
  {
    icon: History,
    title: "Revision History",
    body: "Keep track of committed workspace changes and recovery points.",
  },
  {
    icon: GitMerge,
    title: "Conflict Resolution",
    body: "Identify competing changes and preserve alternatives instead of silently overwriting work.",
  },
];

const DEMO_STEPS = [
  { step: "01", label: "Begin editing a dashboard.", kind: "local" as const },
  { step: "02", label: "Save working changes locally.", kind: "local" as const },
  { step: "03", label: "Experience a connection interruption.", kind: "local" as const },
  { step: "04", label: "Reopen the workspace.", kind: "local" as const },
  { step: "05", label: "Synchronize pending changes when online.", kind: "cloud" as const },
  { step: "06", label: "Resume from another authenticated device.", kind: "cloud" as const },
];

const FAQ_PREVIEW = [
  {
    q: "What is workflow continuity?",
    a: "Workflow continuity preserves not only saved document content, but also the active workflow stage, selected components, drafts, and interface state so you can pick up where you left off.",
  },
  {
    q: "How is SyncWave different from autosave?",
    a: "Autosave generally focuses on document content. SyncWave preserves the broader working context behind the document, including workflow stage, selections and unfinished drafts.",
  },
  {
    q: "Can I switch between devices?",
    a: "Yes. Independently authenticated devices can retrieve the latest synchronized workspace and restore its supported working context.",
  },
  {
    q: "What happens when I lose internet connectivity?",
    a: "Supported local changes are saved in IndexedDB and queued in a local outbox until connectivity returns.",
  },
];

export function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <PublicLayout
      title="SyncWave — Your Work, Always in Sync"
      description="Preserve your working context, recover unfinished workflows and continue across devices with SyncWave, the cross-device workflow continuity engine."
    >
      {/* SECTION 1 — HERO */}
      <section className="px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="mx-auto grid max-w-[1240px] items-center gap-12 lg:grid-cols-[0.88fr_1.12fr]">
          <div>
            <p className="silver-glass-pill mb-5 inline-flex items-center rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A4ABB5]">
              CROSS-DEVICE WORKFLOW CONTINUITY
            </p>

            <h1 className="max-w-xl text-4xl font-bold tracking-tight text-[#F2F3F5] sm:text-5xl sm:leading-[1.08]">
              Your work shouldn&apos;t restart when your device does.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#A4ABB5]">
              Every unfinished workflow represents time, effort and context. SyncWave helps
              preserve more than your saved files — it remembers where you were, what you were
              doing and what remained unfinished.
            </p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#A4ABB5]">
              Move between devices and pick up from your previous working context without
              rebuilding everything from scratch.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/app"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C65A35] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47] sm:w-auto"
              >
                Launch SyncWave
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/how-it-works"
                className="silver-glass inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)] sm:w-auto"
              >
                Discover How It Works
              </Link>
            </div>

            <p className="mt-5 text-xs font-medium text-[#777F8B]">
              Capture your progress. Preserve your context. Resume anywhere.
            </p>
          </div>

          <div className="silver-glass-elevated rounded-2xl p-5 sm:p-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="silver-glass rounded-xl p-4">
                <div className="mb-3 flex items-center justify-between border-b border-[rgba(191,198,209,0.14)] pb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2F3F5]">
                    <Laptop className="h-3.5 w-3.5 text-[#A4ABB5]" aria-hidden="true" />
                    Laptop
                  </span>
                  <span className="rounded bg-[#C65A35]/20 px-2 py-0.5 text-[10px] font-semibold text-[#C65A35]">
                    Data editing stage
                  </span>
                </div>
                <p className="text-[11px] text-[#777F8B]">Workspace</p>
                <p className="text-sm font-semibold text-[#F2F3F5]">Q4 Revenue Overview</p>
                <div className="mt-3 rounded-lg border border-[#C65A35]/45 bg-[#090A0C] p-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#A4ABB5]">Selected widget</span>
                    <span className="font-medium text-[#C65A35]">Revenue by Region</span>
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-[#F2F3F5]">
                    =SUM(EMEA_Q4, APAC_Q4) * 1.12
                  </p>
                  <p className="mt-1 text-[10px] text-[#777F8B]">
                    Formula draft · Last checkpoint
                  </p>
                </div>
              </div>

              <div className="silver-glass rounded-xl p-4">
                <div className="mb-3 flex items-center justify-between border-b border-[rgba(191,198,209,0.14)] pb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2F3F5]">
                    <Tablet className="h-3.5 w-3.5 text-[#A4ABB5]" aria-hidden="true" />
                    Tablet
                  </span>
                  <span className="rounded bg-[#B8F34A]/15 px-2 py-0.5 text-[10px] font-semibold text-[#B8F34A]">
                    Restored editing stage
                  </span>
                </div>
                <p className="text-[11px] text-[#777F8B]">Same workspace</p>
                <p className="text-sm font-semibold text-[#F2F3F5]">Q4 Revenue Overview</p>
                <div className="mt-3 rounded-lg border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#A4ABB5]">Selected component</span>
                    <span className="font-medium text-[#F2F3F5]">Revenue by Region</span>
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-[#F2F3F5]">
                    =SUM(EMEA_Q4, APAC_Q4) * 1.12
                  </p>
                  <p className="mt-1 text-[10px] text-[#B8F34A]">
                    Preserved formula · Restored context
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[rgba(191,198,209,0.16)] bg-[#090A0C] px-4 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="h-1.5 w-10 rounded-full bg-gradient-to-r from-[#BFC6D1] to-[#C65A35]" />
                <span className="text-xs text-[#A4ABB5]">Don&apos;t just save your work. Remember where you left off.</span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B8F34A]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Workspace context restored
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — TRUST / CAPABILITY STRIP */}
      <section className="border-y border-[rgba(191,198,209,0.14)] bg-[#090A0C] px-4 py-5 sm:px-6">
        <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-4 md:grid-cols-4 md:divide-x md:divide-[rgba(191,198,209,0.16)]">
          {CAPABILITY_STRIP.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center justify-center gap-2.5 px-3 py-1">
                <Icon className="h-4 w-4 shrink-0 text-[#A4ABB5]" aria-hidden="true" />
                <span className="text-xs font-medium text-[#A4ABB5]">{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 3 — PROBLEM */}
      <section id="problem" className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
              THE PROBLEM
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
              Your work is more than the files you save.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A4ABB5]">
              A saved document doesn&apos;t necessarily remember the experience of working on it.
              When sessions get interrupted, valuable context can disappear along with them.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {PROBLEM_CARDS.map((card) => (
              <div key={card.num} className="silver-glass rounded-2xl p-6">
                <span className="font-mono text-xs font-semibold text-[#C65A35]">{card.num}</span>
                <h3 className="mt-3 text-base font-semibold text-[#F2F3F5]">{card.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A4ABB5]">{card.body}</p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-sm font-medium text-[#A4ABB5]">
            You shouldn&apos;t have to remember everything just to continue working.
          </p>
        </div>
      </section>

      {/* SECTION 4 — SOLUTION */}
      <section
        id="product"
        className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
              INTRODUCING SYNCWAVE
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
              Not just saved work. Reconstructed work.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A4ABB5]">
              SyncWave is designed to preserve the operational context behind your digital
              workspace. It brings together document state, working context and pending changes to
              help you continue unfinished workflows after interruptions.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {SOLUTION_PILLARS.map((item) => (
              <div key={item.title} className="silver-glass rounded-2xl p-6">
                <h3 className="text-base font-semibold text-[#F2F3F5]">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A4ABB5]">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              to="/product"
              className="inline-flex items-center gap-2 rounded-xl bg-[#C65A35] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
            >
              Explore the Product
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 5 — HOW IT WORKS */}
      <section
        id="how-it-works"
        className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
              SIMPLE BY DESIGN
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
              Three steps. One continuous workflow.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.num} className="silver-glass rounded-2xl p-6">
                <span className="font-mono text-xs font-semibold text-[#C65A35]">
                  {item.num}. {item.title}
                </span>
                <p className="mt-3 text-sm leading-relaxed text-[#A4ABB5]">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              to="/how-it-works"
              className="silver-glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)]"
            >
              Explore How It Works
              <ArrowRight className="h-4 w-4 text-[#A4ABB5]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 6 — FEATURE HIGHLIGHTS */}
      <section
        id="features"
        className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
              BUILT AROUND YOUR WORKFLOW
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
              Everything you need to pick up where you left off.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_HIGHLIGHTS.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="silver-glass rounded-2xl p-6">
                  <Icon className="h-5 w-5 text-[#A4ABB5]" aria-hidden="true" />
                  <h3 className="mt-4 text-base font-semibold text-[#F2F3F5]">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A4ABB5]">{feat.body}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8">
            <Link
              to="/features"
              className="silver-glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)]"
            >
              Explore All Features
              <ArrowRight className="h-4 w-4 text-[#A4ABB5]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 7 — PRODUCT DEMONSTRATION */}
      <section
        id="demo"
        className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
              SEE THE CONTINUITY
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
              One workspace. Different devices. No lost momentum.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A4ABB5]">
              Start editing on your laptop. Experience an interruption. Return on another device.
              SyncWave helps you reconstruct the latest available working context.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DEMO_STEPS.map((item) => (
              <div key={item.step} className="silver-glass rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#C65A35]">
                    {item.step}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      item.kind === "local"
                        ? "bg-[#EAB45B]/15 text-[#EAB45B]"
                        : "bg-[#B8F34A]/15 text-[#B8F34A]"
                    }`}
                  >
                    {item.kind === "local" ? "Local recovery" : "Cloud sync"}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-medium text-[#F2F3F5]">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="silver-glass-elevated mt-7 flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#B8F34A]"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[#F2F3F5]">
                &ldquo;Your workspace is ready. Pick up where you left off.&rdquo;
              </p>
            </div>
            <Link
              to="/app"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#C65A35] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
            >
              Experience SyncWave
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 8 — SECURITY PREVIEW */}
      <section
        id="security"
        className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
      >
        <div className="mx-auto grid max-w-[1240px] items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
              YOUR WORK, YOUR CONTROL
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
              Your workspace belongs to you.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A4ABB5]">
              Workflow continuity should never come at the expense of access control. SyncWave is
              designed around authenticated identities, controlled workspace access and independent
              device sessions.
            </p>
            <div className="mt-7">
              <Link
                to="/security"
                className="silver-glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)]"
              >
                Explore Security
                <ArrowRight className="h-4 w-4 text-[#A4ABB5]" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: Lock, label: "Account-based access" },
              { icon: ShieldCheck, label: "Workspace roles" },
              { icon: RefreshCw, label: "Authorized synchronization" },
              { icon: Laptop, label: "Independent device authentication" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="silver-glass rounded-xl p-4">
                  <Icon className="h-4 w-4 text-[#A4ABB5]" aria-hidden="true" />
                  <p className="mt-2.5 text-sm font-medium text-[#F2F3F5]">{item.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 9 — FAQ PREVIEW */}
      <section id="faq" className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
            Questions about SyncWave?
          </h2>

          <div className="mt-10 space-y-3">
            {FAQ_PREVIEW.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="silver-glass rounded-2xl">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-[#F2F3F5]">{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#A4ABB5] transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#C65A35]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[rgba(191,198,209,0.12)] px-5 py-4 text-sm leading-relaxed text-[#A4ABB5]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/faq"
              className="silver-glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)]"
            >
              View All FAQs
              <ArrowRight className="h-4 w-4 text-[#A4ABB5]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 10 — FINAL CTA */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <div className="silver-glass-elevated relative overflow-hidden rounded-2xl p-8 text-center sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C65A35] to-transparent"
            />
            <h2 className="text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
              Your next session starts where your last one ended.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#A4ABB5] sm:text-base">
              Stop rebuilding interrupted workflows. Start preserving the context behind your work.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/app"
                className="inline-flex items-center gap-2 rounded-xl bg-[#C65A35] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
              >
                Launch SyncWave
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/product"
                className="silver-glass inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)]"
              >
                Explore the Product
              </Link>
            </div>
            <p className="mt-6 text-xs font-medium text-[#777F8B]">Your work. Always in sync.</p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
