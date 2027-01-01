<div align="center">

<img src="build/icon.png" alt="The logo: a dark green journal with a gold mountain and coloured tabs" width="150">

# Journal 2027

**A cosy, private journal for one year, made to feel like a real book on a café table.**

![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-25314D?style=flat-square)
![Works offline](https://img.shields.io/badge/works-offline-4B5A3F?style=flat-square)
![No account](https://img.shields.io/badge/account-none-AD5033?style=flat-square)
![Electron](https://img.shields.io/badge/Electron-React%20%2B%20TypeScript-5C1F2C?style=flat-square)

[What it is](#what-it-is) · [A look inside](#a-look-inside) · [Install](#install) · [Technology](#technology) · [Privacy](#your-data-stays-yours)

<img src="docs/screenshots/home.webp" alt="The home page: an open journal with punch cards in a pocket, two photos, a calendar and torn paper notes" width="900">

</div>

## What it is

Journal 2027 is a Windows desktop app for the small things in a year: habits, hikes, books, games, dates, plans and worries. It is part scrapbook, part travel passport and part café notebook.

It is a journal, not a tracker. There are **no streaks, no "missed days", no percentages and no reminders**. A card fills up when it fills up.

## A look inside

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/cover.webp" alt="The closed journal with a green cloth cover beside a cup of coffee"><br><b>The cover.</b> Click it, and the journal opens.</td>
    <td width="50%"><img src="docs/screenshots/cards.webp" alt="Punch cards in a pocket and on a key ring"><br><b>Punch cards.</b> Café-style cards for habits, each with a small reward. Cards you don't need now rest on the key ring.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/passport.webp" alt="Passport pages with ink stamps for new places and hikes"><br><b>Passport.</b> Stamps for new places, hikes and brave moments.</td>
    <td><img src="docs/screenshots/hike.webp" alt="A hike page with three taped photos and handwritten notes"><br><b>Memory pages.</b> Tape in photos, give a rating and write down what you want to remember.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/books.webp" alt="A page with the current book and a shelf of finished ones"><br><b>Books, games and projects.</b> What's on the go, what's for someday, and a shelf for what's finished.</td>
    <td><img src="docs/screenshots/vision.webp" alt="A cork board with photos, paper, stickers and quotes"><br><b>Vision board.</b> A cork board for photos, words, tape and stickers. You can save it as a picture.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/us.webp" alt="A jar full of folded date ideas and twelve tickets"><br><b>Us two.</b> Pull a date idea from the jar, and keep a ticket for each month.</td>
    <td><img src="docs/screenshots/worry.webp" alt="An empty glass jar and a slip of paper to write a worry on"><br><b>Worry jar.</b> Write it down, fold it and put it in. Worries never show up on any other page.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/polish.webp" alt="A Polish conversation in a café, with the questions you might hear"><br><b>Polish.</b> A storybook in eight everyday chapters. It teaches what people are likely to ask you, and how to answer.</td>
    <td><img src="docs/screenshots/back.webp" alt="A list of exercises with drawings and a map of the muscles"><br><b>Strong back.</b> A home routine of up to 20 minutes, with moving drawings and a muscle map. It is not medical advice.</td>
  </tr>
</table>

### Every month looks different

Each month has its own colours, lettering and doodles. Finished books, hikes, photos and dates appear on its page by themselves, and you can move them around and decorate. All twelve months can be saved as one PDF.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/month-january.webp" alt="January: icy blue, filled with photos and stamps"></td>
    <td width="50%"><img src="docs/screenshots/month-april.webp" alt="April: pink, with cherry blossom and a green bird"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/month-july.webp" alt="July: turquoise, with a smiling whale"></td>
    <td><img src="docs/screenshots/month-october.webp" alt="October: orange, with a sleeping fox and mushrooms"></td>
  </tr>
</table>

*Everything written in these pictures is made up.*

## Install

You need a Windows PC, [Git](https://git-scm.com/downloads) and [Node.js](https://nodejs.org) 22.12 or newer. There is no ready-made download yet, so you build the installer yourself:

```
git clone https://github.com/Our-Little-Cloud/year-journal.git
cd year-journal
npm ci
npm run dist
```

Then open the `dist` folder and run **Journal-2027-Setup-1.2.0.exe** (the number changes with the version). It installs for your Windows user only and puts a shortcut on the desktop.

**To update,** close the journal, run `git pull`, repeat the last two commands and run the new installer. Your journal stays as it is.

**To hear the Polish sentences,** add the Polish voice in the Windows speech settings. Everything else works without it.

### Make it your own

Copy `src/main/starter.json` to `src/main/starter.private.json` and change the town, punch cards and date ideas. Do this before you build and open the journal for the first time, because the lists only fill a new journal. Git ignores the private file, but an installer you build will contain it, so don't share that installer.

## Keyboard

| Keys | What they do |
|---|---|
| `Ctrl` + `Page Up` / `Page Down` | turn to the section before or after |
| `Ctrl` + `Home` | go to the home page |
| `Tab`, `Enter` | move around and choose |
| Arrow keys | move the chosen piece on a board |
| `Ctrl` + `Z` / `Ctrl` + `Y` | undo and redo on a board |
| `Esc` | put away what you are holding |

## Your data stays yours

- **Nothing leaves your computer.** There is no account, no tracking and no cloud, and the app blocks its own web requests.
- **Everything is in one folder:** `%APPDATA%\Journal 2027\data`. Uninstalling the app leaves it there.
- **It saves as you go** and makes a backup each day you use it, keeping the last ten.
- **Settings** has *Export everything*, which puts the whole journal in one zip file, and *Restore from backup*.
- **The files are not encrypted or locked with a password.** Anyone who can use your Windows account can open them.

## Technology

| Part | Made with |
|---|---|
| Desktop app | [Electron](https://www.electronjs.org) |
| Pages | [React](https://react.dev) and [TypeScript](https://www.typescriptlang.org) |
| Build | [electron-vite](https://electron-vite.org), [Vite](https://vite.dev) and [electron-builder](https://www.electron.build) |
| Storage | SQLite, through Node's built-in `node:sqlite` |
| Drawings | hand-written SVG, with filters for the ink and stamps |
| Paper | textures painted by a script with [sharp](https://sharp.pixelplumbing.com) |
| Fonts | League Gothic, Courier Prime and Kalam, included in the app (SIL Open Font License) |
| Tests | [Playwright](https://playwright.dev) clicks through the real app; separate checks cover saving and backups |

The window runs in Electron's sandbox with no access to Node. It can only send a fixed set of actions to the main process, which checks each one before it writes to the journal.

```
src/main       saving, backups, files and printing
src/preload    the small bridge between the two sides
src/renderer   the journal itself: pages, drawings and styles
src/shared     types used by both sides
tools          paper textures and tests
```

### For developers

| Command | What it does |
|---|---|
| `npm run dev` | run the app while you work on it, with its own separate journal |
| `npm run typecheck` | check the types |
| `npm run shots` | build, test the main flows and take screenshots |
| `npm run test:store` | test saving, backups and recovery |
| `npm run dist` | build the installer |
