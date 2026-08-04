"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconSun, IconMoon } from "@tabler/icons-react";
import LogoIcon from "@/components/shared/LogoIcon";
import { useTypingStore } from "@/store/typingStore";

const navLinks = [
  { label: "Play", href: "/" },
  { label: "Profile", href: "/profile" },
  { label: "Settings", href: "/settings" },
];

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const resetTest = useTypingStore((state) => state.resetTest);

  // Avoid hydration mismatch
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  return (
    <nav className="w-full border-b border-[var(--border)] bg-[var(--background)]">
      <div className="mx-auto flex h-14 max-w-[1550px] items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-2" onClick={resetTest}>
          <LogoIcon
            size={30}
            className="text-[var(--accent)] transition-transform duration-200 group-hover:scale-110"
          />
          <span className="font-bold tracking-wide text-[var(--foreground)] text-sm sm:text-base">
            Type<span className="text-[var(--accent)]">Rush</span>
          </span>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-4 sm:gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors duration-200 hover:text-[var(--accent)] ${
                pathname === link.href
                  ? "text-[var(--accent)]"
                  : "text-[var(--muted)]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-lg p-2 text-[var(--muted)] transition-all duration-200 hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
            aria-label="Toggle theme"
          >
            {mounted ? (
              theme === "dark" ? (
                <IconSun size={18} />
              ) : (
                <IconMoon size={18} />
              )
            ) : (
              <IconMoon size={18} />
            )}
          </button>
        </div>
      </div>
    </nav>
  );
}
