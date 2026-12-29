"use client";

import { useChecks } from "@/lib/checks";
import { Icon } from "./Icon";

// Says if the Chrome extension is working in this browser.
export function ExtensionStatus() {
  const { extension, old, pricing } = useChecks();
  return (
    <p aria-live="polite" className={`mb-9 flex w-fit items-center gap-3 rounded-xl px-5 pb-2.5 pt-3.5 text-lg font-semibold ${extension && !old ? "bar-accent text-night" : "bg-tint"}`}>
      <Icon name={extension && !old ? "shield" : "layers"} className="mb-1 size-6 shrink-0" />
      {!extension ? "The extension isn't connected in this browser yet." : old ? "Connected, but it's an older version. Press the reload arrow on it in chrome://extensions, then reload this page." : !pricing ? "Connected. A newer version also reads competitors' prices: download it and replace your folder with it." : "The extension is connected."}
    </p>
  );
}
