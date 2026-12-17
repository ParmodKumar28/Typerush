"use client";

import { IconRefresh } from "@tabler/icons-react";

export default function RestartButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--muted)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)]"
    >
      <IconRefresh
        size={16}
        className="transition-transform duration-300 group-hover:rotate-180"
      />
      Refresh Words
    </button>
  );
}
