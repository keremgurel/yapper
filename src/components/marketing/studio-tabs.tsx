"use client";

import { FileText, Lightbulb, Send, Video, Scissors } from "lucide-react";
import { GlassTabs } from "@/components/liquid-glass";
import type { PreviewStep } from "./studio-preview";

const tabs = [
  { value: "Idea", label: "Ideas", Icon: Lightbulb },
  { value: "Script", label: "Script", Icon: FileText },
  { value: "Record", label: "Record", Icon: Video },
  { value: "Edit", label: "Edit", Icon: Scissors },
  { value: "Publish", label: "Publish", Icon: Send },
] as const;

/** The five Studio stages as a liquid glass segmented control. */
export default function StudioTabs({
  value,
  onChange,
}: {
  value: PreviewStep;
  onChange: (value: PreviewStep) => void;
}) {
  return (
    <div className="relative z-[2] mb-7 flex justify-center max-md:mb-5">
      <GlassTabs
        aria-label="Explore Studio"
        size="lg"
        value={value}
        onValueChange={onChange}
        highlightClassName="bg-white dark:bg-white/15"
        options={tabs.map(({ value: tab, label, Icon }) => ({
          value: tab,
          label: <span className="max-sm:sr-only">{label}</span>,
          icon: <Icon aria-hidden />,
          "aria-label": label,
        }))}
      />
    </div>
  );
}
