"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/lib/i18n";
import {
  getTrackingChoice,
  setTrackingChoice,
  subscribeTrackingChoice,
} from "@/lib/meta-pixel";

export default function TrackingNotice() {
  const { t: content } = useI18n();
  const notice = content.trackingNotice;
  // Treated as answered during static rendering so it only appears client-side.
  const choice = useSyncExternalStore(
    subscribeTrackingChoice,
    getTrackingChoice,
    () => "ok" as const
  );

  if (choice) return null;

  return (
    <section
      aria-label={notice.label}
      className="fixed bottom-4 inset-x-4 sm:start-auto sm:end-4 sm:w-96 z-40 bg-white border border-charcoal/10 rounded-lg shadow-xl p-4 animate-in fade-in slide-in-from-bottom-4 duration-300 motion-reduce:animate-none"
    >
      <p className="text-charcoal text-sm leading-relaxed">{notice.text}</p>
      <div className="flex justify-end gap-2 mt-3">
        <button
          type="button"
          onClick={() => setTrackingChoice("out")}
          className="px-4 py-2 text-sm font-[450] text-charcoal border border-charcoal/20 rounded-md hover:border-royal-blue hover:text-royal-blue transition-colors duration-150"
        >
          {notice.optOutLabel}
        </button>
        <button
          type="button"
          onClick={() => setTrackingChoice("ok")}
          className="px-4 py-2 text-sm font-[450] bg-royal-blue text-white rounded-md hover:bg-royal-blue/90 transition-colors duration-150"
        >
          {notice.acceptLabel}
        </button>
      </div>
    </section>
  );
}
