# ⚡ TypeRush

A typing speed test that lives in your browser. Pick a time, start typing, and see how fast you really are. There's no sign-up and no server: your scores stay on your own machine.

![A TypeRush test in progress](docs/screenshots/typing.png)

## What you can do

- Take a 15, 30, 60 or 120 second test with easy, medium or hard words.
- Watch your speed and accuracy as you type. The words slide past, so your eyes can stay in one place.
- See how each run went on a second-by-second chart.
- Keep track of your personal bests and daily streak, and watch the yearly activity graph fill up.
- Make it yours with a dark or light theme, four fonts, four caret styles and three keyboard sounds.
- Turn on **blind mode** to hide your live stats, or **strict mode** if you want to fix every mistake before moving on.
- Back up your history to a JSON file and restore it later.

It works on phones too. Just tap the words to bring up the keyboard.

## A quick look

**Before you start**

![Home screen](docs/screenshots/home.png)

**After a run**

![Results screen](docs/screenshots/results.png)

**Your profile** (shown with sample data)

![Profile page](docs/screenshots/profile.png)

<details>
<summary>More screenshots: settings, light theme and mobile</summary>

![Settings page](docs/screenshots/settings.png)

![Light theme](docs/screenshots/light.png)

<img src="docs/screenshots/mobile.png" alt="Home screen on a phone" width="320" />

</details>

## Run it locally

You'll need Node.js 20.9 or newer.

```bash
git clone https://github.com/ParmodKumar28/Typerush.git
cd Typerush
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

Other handy commands:

```bash
npm run build    # production build
npm start        # serve the production build
npm run lint     # check for problems
npm run format   # tidy up the code
```

## How scores are worked out

- **WPM** counts five correct characters as one word, over the time you've been typing.
- **Accuracy** is the share of your keystrokes that were right. Fixing a typo doesn't erase it.
- **Streak** is the number of days in a row you've finished at least one test.

If you stop a test early, you'll still see your results, but they aren't saved. That way a lucky three seconds can't become your personal best.

Press <kbd>Tab</kbd> at any point to restart. You can change it to <kbd>Esc</kbd> or switch it off in Settings.

## Built with

Next.js, React, TypeScript, Tailwind CSS and Zustand, with Framer Motion for animation and Recharts for the graphs. The sounds are generated on the fly with the Web Audio API, so there are no audio files to download.

The code is in `src/`:

```
src/
├── app/          # pages: play, profile, settings
├── components/   # UI, grouped by feature
├── data/         # word lists
├── hooks/        # keyboard input and timer
├── store/        # app state and saved data
├── types/        # shared TypeScript types
└── utils/        # scoring, sounds, confetti, backups
```

## License

[MIT](LICENSE)

---

Made with ❤️ by [Parmod Kumar](https://github.com/ParmodKumar28)
