# Japanese Resume Builder (`jp-rirekisho`)

> **Region-specific (JP · Class A)**: Designed specifically for Japanese A4/B5 *Rirekisho* (履歴書) conventions. Check the employer’s requirements. This is an independent layout, not an official template.

An offline, zero-upload Japanese A4/B5 resume builder with automatic Western-to-Wareki (令和 / 平成 / 昭和) education timeline calculation, browser-local 30×40 mm ID photo cropping, and clean print/PDF export. Zero signup, zero recruiter data harvesting.

- **Official Website**: <https://peterkuo.github.io/jp-rirekisho/>
- **Public App Directory**: <https://peterkuo.github.io/webApps/>

## Key Features

- **100% Local & Zero Upload**: All form text and ID photos are processed and stored strictly inside your browser (`localStorage` + local `<canvas>` 3:4 photo cropping). Nothing is ever uploaded.
- **A4 & B5 Print Layouts**: Toggle between A4 (`210×297 mm`) and B5 (`182×257 mm`) proportions with clean print CSS (`@page` sized automatically) for crisp PDF export via browser Print → Save as PDF.
- **Auto Western ⇄ Wareki & School-Year Calculator**:
  - Calculates Japanese school entrance and graduation years from your Date of Birth using Japan's **April 2 – April 1** School Education Act cohort rule (including *Hayaumare* 早生まれ detection) and optional gap/repeat years (*ronin*).
  - Supports instant switching between **Wareki (和暦: 令和 / 平成 / 昭和)** and **Western (西暦)** across the entire resume, with exact era transition handling (e.g., April 2019 = 平成31, May 2019 = 令和元).
- **MHLW 2021 & Classic Support**: Optional gender field by default (following MHLW's 2021 recommended template), plus an optional toggle for classic commute time, dependents, and spouse fields.
- **Disclaimer**: Local reference and calculation tool only; not formal legal or official submission advice. Always follow employer-specified templates when provided.

## Languages

Per the Class (A) hard region-limited policy, the in-app UI provides **Japanese (`ja`)** and **English (`en`)**; all other browser locales safely fall back to English (`en`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/jp-rirekisho/`. The request uses a fixed title and a random cache buster, excluding URL parameters, fragments, and all user input. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy; use **? → Check for updates and install** to upgrade it.

With the page focused, press `Ctrl+S`, `⌘S`, or open **? → Download offline HTML** to save a portable standalone `offline.html` file.

- **iPhone / iPad (Safari)**: Tap **Share → Add to Home Screen → Add**.
- **Android (Chrome)**: Open **⋮ → Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
