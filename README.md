# XONE Studio Docs

The user manual of [XONE Studio](https://github.com/xonevn-ai/Xone-Studio-Desktop), the free music program
from XONE, in English and Vietnamese. Built with [Astro Starlight](https://starlight.astro.build) and published
on GitHub Pages at <https://xonevn-ai.github.io/xone-studio-docs/>.

XONE Studio is based on the open-source project Nota (AGPL-3.0). · XONE Studio dựa trên dự án mã nguồn mở Nota (AGPL-3.0).

## Run it

Node **22.23.4 or newer** (Astro 7.5 needs it; `.nvmrc` says 24).

```bash
npm ci
npm run dev        # http://localhost:4321/xone-studio-docs/
npm run build      # → dist/
npm run preview    # serve dist/
npm test           # app pages exist in both languages, twins match, Vietnamese anchors resolve
npm run check      # after a build: twins' `updated:`, coverage.yml, screenshot ids, sources, links
```

`BASE_PATH=/ npm run dev` serves the site at the root instead of `/xone-studio-docs/`.

## The contract with the app

The app opens pages at `https://xonevn-ai.github.io/xone-studio-docs/` + (`vi/` or nothing) + page + `/`
(the app's manual links and `ManualLanguage.cs`). So:

- English lives at the root (`src/content/docs/<page>.mdx`), Vietnamese under `src/content/docs/vi/<page>.mdx`.
- The pages the app opens must exist in both: the home page, `start-here/first-track`, `plugins` and every
  `devices/…` page in the app's `Assistant/DeviceSlugs.cs`. `npm test` checks this against
  `scripts/device-slugs.txt`; to check against the app itself:

  ```bash
  XONE_APP_REPO=../Xone-Studio-Desktop node scripts/check-slugs.mjs
  # after the app adds a device:
  node scripts/check-slugs.mjs <path to DeviceSlugs.cs> --update-snapshot
  ```

- The app's Assistant reads an index built from this repo
  (the app's smoke test with `--manual-index-build <this repo> <out.json.gz>`,
  see `specs/098-assistant-panel/contracts/manual-index.md` in the app repo). It pairs a Vietnamese page's
  sections with the English page's **by position**, so a translation keeps the same `##` headings in the same
  order and the same `<At id="…" />` anchors. `npm test` checks both.
- `<At id="ui:…" />` / `<At id="cmd:…" />` marks a step the Assistant can show in the app; ids must exist in the
  app's `AnchorRegistry` or command catalog. `<At id="none" />` marks a section that explains rather than
  instructs. Don't invent ids.
- Translated headings get Vietnamese ids, so links into a section (`../mixer/#cue-your-own-mix`) are rewritten
  for the Vietnamese pages by `node scripts/fix-vi-anchors.mjs`. Run it after translating or renaming headings.

## Contributing

- Write from the app's code and `XONE_CHANGELOG.md`; describe only what the app does.
- Change a page in English and Vietnamese together, and bump `updated:` in both.
- Vietnamese follows the app's word list (`docs/localization/VIETNAMESE.md` in the app repo): short sentences,
  device and control names in English, UI labels as the Vietnamese interface shows them (`Branding/vi.json`).
- New page: copy `templates/page.mdx` or `templates/device.mdx`.
- Open a pull request; the Pages workflow builds and runs `npm test` on every push to `main`.

## Layout

| Path | What |
|---|---|
| `src/content/docs/<page>.mdx` | English page |
| `src/content/docs/vi/<page>.mdx` | Vietnamese twin — same path, same structure |
| `src/components/` | `Shot` (themed screenshot), `Kbd` (key caps), `At` (Assistant anchor) — import via `@components/…` |
| `src/assets/shots/{dark,light}/` | Screenshots, listed in `shots/manifest.yml` |
| `src/styles/` | The XONE Studio theme (violet accent from the app icon) and the Geist fonts |
| `coverage.yml` | App features → their pages |
| `scripts/` | `check-slugs.mjs`, `fix-vi-anchors.mjs`, `check.mjs`, `shortcuts.mjs` |
| `shots/` | The screenshot harness — see [Screenshots](#screenshots) |

## Screenshots

Every picture is the real app, rendered headlessly by `shots/app` (C#, Avalonia.Headless) in both themes, with
XONE's violet accent (Settings ▸ Appearance ▸ Accent) and the machine's user, computer and device names
scrubbed. The phone pages come from the app repo's stand-in server, shot with Chrome.

```bash
# the app checkout (default ../Xone-Studio-Desktop) and, optionally, a native engine built elsewhere
export XONE_APP_REPO=../Xone-Studio-Desktop XONE_NATIVE_DIR=<path to the engine build folder>
npm i --no-save playwright-core                 # once, for the phone (remote) shots
export CHROMIUM_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe"
npm run shots                                   # everything → src/assets/shots/{dark,light}/
npm run shots -- devices/volt --theme light     # some ids, one theme
npm run shots -- --lang vi --source app         # the Vietnamese interface → src/assets/shots-vi/
```

`shots/manifest.yml` lists every shot and its scene. A text in a frame that names the upstream project is
reported (`UPSTREAM-TEXT`) and left out of the picture.

## Licence

- Site code — configuration, components, styles, scripts and workflows: MIT, see [LICENSE](LICENSE).
- Documentation text written by XONE: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), © XONE and
  contributors.
- Geist fonts: SIL OFL 1.1, see `src/assets/fonts/OFL-1.1-Geist.txt`.
- The XONE name and logo are trademarks of XONE and are not covered by these licences.
