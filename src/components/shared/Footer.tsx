"use client";

import Link from "next/link";
import LogoIcon from "@/components/shared/LogoIcon";
import { IconHeart } from "@tabler/icons-react";

const footerLinks = [
  { label: "Settings", href: "/settings" },
];

export default function Footer() {
  return (
    <footer className="w-full border-t border-[var(--border)] mt-12 py-4">
      <div className="mx-auto flex flex-col sm:flex-row h-auto sm:h-16 max-w-[1550px] items-center justify-between gap-3 px-6 py-3 sm:py-0">
        {/* Left — copyright */}
        <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
          <LogoIcon size={24} className="text-[var(--accent)]" />
          <span>© {new Date().getFullYear()} TypeRush</span>
        </div>

        {/* Center — Made with Love */}
        <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <span>Made with</span>
          <IconHeart size={14} className="text-red-500 fill-red-500 animate-pulse" />
          <span>by <strong className="font-semibold text-[var(--foreground)]">Parmod Kumar</strong></span>
        </div>

        {/* Right — links */}
        <div className="flex items-center gap-5">
          {footerLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-xs text-[var(--muted)] transition-colors duration-200 hover:text-[var(--foreground)]"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
