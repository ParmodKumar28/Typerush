interface Props {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

/** One choice within a group of mutually exclusive settings. */
export default function OptionButton({ active, onClick, children }: Props) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-w-0 items-center justify-center gap-2 rounded-xl border p-3 text-xs font-semibold capitalize transition ${
        active
          ? "border-accent bg-accent/10 text-accent"
          : "border-border bg-background text-muted hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
