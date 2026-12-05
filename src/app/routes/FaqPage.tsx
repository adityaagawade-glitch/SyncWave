import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { HeroBackdrop, PublicLayout } from "@/components/public/PublicLayout";

const FAQ_GROUPS = [
  {
    group: "General Questions",
    items: [
      {
        q: "Q1. What is SyncWave?",
        a: "SyncWave is a workflow continuity platform designed to preserve the working context behind digital workspaces and help users continue unfinished workflows across devices.",
      },
      {
        q: "Q2. How is SyncWave different from a normal autosave feature?",
        a: "Autosave generally focuses on document content. SyncWave focuses on the broader working context, including supported workflow stages, selected components, drafts and temporary working information.",
      },
      {
        q: "Q3. Who is SyncWave designed for?",
        a: "SyncWave is designed for users who work with complex browser-based applications and need to preserve context when sessions are interrupted or devices change.",
      },
    ],
  },
  {
    group: "Workflow Questions",
    items: [
      {
        q: "Q4. What information can SyncWave preserve?",
        a: "It preserves workspace identity, navigation, selected components, workflow stage, supported drafts, formula scratchpad expressions and relevant interface settings.",
      },
      {
        q: "Q5. Can I move from a laptop to a tablet?",
        a: "Yes. Each device can authenticate independently and retrieve the latest authorized synchronized workspace context. The layout adapts to the new screen.",
      },
      {
        q: "Q6. Does SyncWave automatically execute unfinished actions?",
        a: "No. Operations requiring explicit confirmation, such as publishing or destructive resets, return in a safe pending-confirmation state rather than executing automatically.",
      },
    ],
  },
  {
    group: "Offline & Sync Questions",
    items: [
      {
        q: "Q7. What happens when I lose internet connectivity?",
        a: "Supported local changes are saved locally in IndexedDB and queued for synchronization when connectivity returns.",
      },
      {
        q: "Q8. Can another device instantly access unsynchronized offline changes?",
        a: "No. Changes that have not reached the cloud remain on the original device until it reconnects and synchronizes them.",
      },
      {
        q: "Q9. What happens if two devices edit the same workspace?",
        a: "SyncWave detects revision conflicts, preserves competing changes and provides a conflict resolution view rather than silently overwriting work.",
      },
    ],
  },
  {
    group: "Account & Security Questions",
    items: [
      {
        q: "Q10. Do devices share login sessions?",
        a: "No. Each device authenticates independently.",
      },
      {
        q: "Q11. What are workspace roles?",
        a: "Owner, Editor and Viewer represent different levels of workspace access.",
      },
      {
        q: "Q12. How are registered devices tracked?",
        a: "Each authenticated device registers a device record visible under the Devices & Settings view so you can monitor active sessions and pending changes.",
      },
    ],
  },
];

export function FaqPage() {
  const [openKey, setOpenKey] = useState<string | null>("Q1. What is SyncWave?");
  const shouldReduceMotion = useReducedMotion();

  return (
    <PublicLayout
      title="SyncWave FAQ — Frequently Asked Questions"
      description="Get answers about SyncWave, working context, offline recovery, cloud synchronization, device switching and workspace permissions."
    >
      <section className="relative overflow-hidden px-4 pb-12 pt-14 sm:px-6 sm:pt-20">
        <HeroBackdrop subtle />
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-[#F2F3F5] sm:text-5xl">
            Questions? <span className="text-[#B8F34A]">Let&apos;s pick up where we left off.</span>
          </h1>
          <p className="mt-4 text-base text-[#A4ABB5]">
            Everything you need to understand workflow continuity and how SyncWave is designed to
            work.
          </p>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-10">
          {FAQ_GROUPS.map((section) => (
            <div key={section.group} className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
                {section.group}
              </h2>
              {section.items.map((item) => {
                const isOpen = openKey === item.q;
                return (
                  <div key={item.q} className="silver-glass rounded-2xl">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenKey(isOpen ? null : item.q)}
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
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                          className="border-t border-[rgba(191,198,209,0.12)] px-5 py-4 text-sm leading-relaxed text-[#A4ABB5]"
                        >
                          {item.a}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold text-[#F2F3F5]">Still have questions?</h2>
          <p className="mt-2 text-sm text-[#A4ABB5]">
            Explore SyncWave and experience the workflow continuity engine.
          </p>
          <div className="mt-6">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 rounded-xl bg-[#C65A35] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
            >
              Launch SyncWave
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
