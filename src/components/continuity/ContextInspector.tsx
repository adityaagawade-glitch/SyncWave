import { X } from "lucide-react";
import { ScrollFadeList } from "@/components/ui/ScrollFadeList";
import { TactileButton } from "@/components/ui/TactileButton";
import { useSyncWaveStore } from "@/stores/syncwave-store";

export function ContextInspector() {
  const {
    context,
    contextSync,
    outbox,
    showContextInspector,
    setShowContextInspector,
  } = useSyncWaveStore();

  if (!showContextInspector) return null;

  return (
    <aside
      aria-label="Context Inspector"
      className="fixed bottom-4 right-4 z-40 flex max-h-[75vh] w-[min(440px,calc(100vw-2rem))] flex-col rounded-xl border border-[#3B4C6E] bg-[#0F172A]/95 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-center justify-between border-b border-[#2A3752] px-4 py-3">
        <div>
          <h3 className="font-mono-head text-xs font-semibold text-white">
            Context Inspector (Live)
          </h3>
          <p className="text-[11px] text-[#94A3B8] tabular-nums">
            seq {context.seq} · {contextSync?.contextDirty ? "dirty (local)" : "cloud-ack"} · outbox {outbox.length}
          </p>
        </div>
        <TactileButton
          size="sm"
          variant="ghost"
          aria-label="Close Context Inspector"
          onClick={() => setShowContextInspector(false)}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </TactileButton>
      </div>

      <ScrollFadeList className="p-3">
        <pre className="whitespace-pre-wrap break-words font-mono-head text-[11px] leading-relaxed text-blue-200">
          {JSON.stringify(context, null, 2)}
        </pre>
      </ScrollFadeList>
    </aside>
  );
}
