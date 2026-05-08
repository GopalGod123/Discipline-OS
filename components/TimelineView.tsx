"use client";

import { useEffect, useRef } from "react";
import { TimelineBlock } from "./TimelineBlock";
import { nowMinutes, timeToMinutes } from "@/hooks/useNow";
import type { ScheduleBlock } from "@/lib/types";

interface Props {
  blocks: ScheduleBlock[];
  completed: Record<string, boolean>;
  onToggle: (id: string) => void;
  now: Date;
}

export function TimelineView({ blocks, completed, onToggle, now }: Props) {
  const currentRef = useRef<HTMLDivElement>(null);
  const currentMin = nowMinutes(now);

  useEffect(() => {
    setTimeout(() => {
      currentRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  }, []);

  const currentIdx = blocks.findIndex((b, i) => {
    const blockMin = timeToMinutes(b.time);
    const nextMin =
      i < blocks.length - 1 ? timeToMinutes(blocks[i + 1].time) : 24 * 60;
    return currentMin >= blockMin && currentMin < nextMin;
  });

  return (
    <div className="relative">
      {blocks.map((block, i) => {
        let status: "past" | "current" | "future" = "future";
        if (i < currentIdx) status = "past";
        else if (i === currentIdx) status = "current";

        return (
          <div key={block.id} ref={status === "current" ? currentRef : undefined}>
            {/* NOW separator line */}
            {status === "current" && i > 0 && (
              <div className="relative my-2 flex items-center gap-4">
                <div className="w-[4.5rem] shrink-0 text-right">
                  <span className="text-[10px] font-black tracking-wider text-emerald-400">
                    NOW
                  </span>
                </div>
                <div className="flex items-center justify-center" style={{ width: 14 }}>
                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.6)]" />
                </div>
                <div className="h-[1.5px] flex-1 rounded-full bg-gradient-to-r from-emerald-400/70 via-emerald-400/20 to-transparent" />
              </div>
            )}
            <TimelineBlock
              block={block}
              status={status}
              completed={!!completed[block.id]}
              onToggle={() => onToggle(block.id)}
            />
          </div>
        );
      })}
    </div>
  );
}
