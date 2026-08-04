# TypeRush ⚡

A modern, fast, and customizable typing speed testing application built with Next.js 16, React 19, TypeScript, and Tailwind CSS.

Features a real-time sliding text reel, synthesized Web Audio sound effects, detailed typing telemetry, local progress tracking, and full theme customization.

---

## 🚀 Key Features

- **Single-Row Typing Reel**: Smooth, GPU-accelerated horizontal text carousel that keeps your active character anchored at natural eye level.
- **Web Audio Sound Effects**: Zero-latency synthesized keystroke clicks with 3 selectable presets (**Mechanical**, **Typewriter**, **Soft**) and preset-aware error sounds.
- **Score Comparisons & Celebrations**: Automatic comparison against your previous run (`+X WPM vs Last Test`) and all-time record (`NEW PERSONAL BEST!`) with celebratory micro-particle sparkle effects.
- **Profile & Activity Tracking**: Local profile stats, streak counter, performance history graphs, and GitHub-style 365-day annual activity contributions.
- **Deep Customization**: Toggle caret styles (Line, Block, Underline, Off), Smooth Caret sliding animation, custom font families (JetBrains Mono, Inter, Roboto Mono, Courier), Blind Mode, Strict Mode, and quick restart keys.
- **Data Export & Import**: Backup and restore your complete typing history as JSON files anytime.
- **Responsive & Accessible**: Fully optimized for touch devices, mobile screens, laptops, and ultra-wide displays.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16 App Router](https://nextjs.org/)
- **UI & Components**: [React 19](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) with localStorage persistence
- **Audio Engine**: Native Web Audio API Synthesizer (0 external audio assets)
- **Icons**: [Tabler Icons](https://tabler-icons.io/)

---

## 💻 Getting Started

### Prerequisites

- Node.js 18.0 or higher
- npm, yarn, or pnpm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/ParmodKumar28/Typerush.git
   cd Typerush
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
src/
├── app/                  # Next.js App Router pages (Home, Profile, Settings)
├── components/
│   ├── profile/          # Activity Graph & Profile components
│   ├── results/          # Results screen & WPM timeline chart
│   ├── shared/           # Navbar, Footer, Providers, Logo
│   └── typing/           # WordDisplay reel, StatsBar, ModeSelector
├── hooks/                # Custom hooks (useTypingEngine)
├── store/                # Zustand stores (typingStore, profileStore, settingsStore)
├── types/                # TypeScript definitions
└── utils/                # Sound synthesizer, confetti engine, word lists
```

---

## 📜 License

MIT License. Free for personal and commercial use.

---

Made with ❤️ by **[Parmod Kumar](https://github.com/ParmodKumar28)**

