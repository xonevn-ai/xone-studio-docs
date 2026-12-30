#!/usr/bin/env node
// Take the screenshots listed in shots/manifest.yml.
//
//   npm run shots                        everything
//   npm run shots -- devices/volt        ids equal to or under a prefix (several allowed)
//   npm run shots -- --source app        only app (or remote) shots
//   npm run shots -- --theme light       only one theme
//   npm run shots -- --lang vi           retake the app shots with that interface language, into
//                                        src/assets/shots-vi/ (the Shot component prefers them on /vi/
//                                        pages). The language file is the app's own
//                                        (Branding/<code>.json in its Application project), or
//                                        XONE_TRANSLATIONS=<path to a language file>.
//   CHROMIUM_PATH=/path/to/chromium      use that browser instead of Playwright's own
//
// Environment: XONE_REPO — the XONE Studio checkout (default ../Xone-Studio-Desktop);
//              XONE_NATIVE_DIR — a native engine built elsewhere (passed to the app's build).
//
// remote shots: the XONE Studio Remote phone page on the app repo's stand-in app, at phone
//               size, in Studio Dark (dark) and Studio Light (light).
// app shots:    the real app, rendered headlessly by shots/app (C#, Avalonia.Headless) in
//               both themes with XONE's violet accent, with the machine's user/device names
//               scrubbed.
// Output: src/assets/shots/<theme>/<id>.webp
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The XONE Studio app checkout (Xone-Studio-Desktop next to this repo, or XONE_APP_REPO).
const appRepo = path.resolve(process.env.XONE_APP_REPO ?? path.join(root, '../Xone-Studio-Desktop'));
// A file of the app's managed code, found in whichever project folder has it (src/managed/<project>/<rel>).
const managedFile = (rel) => {
  const managed = path.join(appRepo, 'src/managed');
  for (const project of fs.existsSync(managed) ? fs.readdirSync(managed) : []) {
    const file = path.join(managed, project, rel);
    if (fs.existsSync(file)) return file;
  }
  return path.join(managed, rel);
};
// A native engine built elsewhere (XONE_NATIVE_DIR), passed to the app's build.
const nativeDir = process.env.XONE_NATIVE_DIR;

// ── args ────────────────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const opt = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv.splice(i, 2)[1] : undefined;
};
const onlySource = opt('--source');
const lang = opt('--lang');
const onlyTheme = opt('--theme');
const prefixes = argv.filter((a) => !a.startsWith('--'));

// --lang <code>: app shots only, with that interface language, into their own folder.
const cache = path.join(root, lang ? `shots/.cache-${lang}` : 'shots/.cache');
const assets = path.join(root, lang ? `src/assets/shots-${lang}` : 'src/assets/shots');
let langFile;
if (lang) {
  if (onlySource && onlySource !== 'app') throw new Error('--lang only applies to app shots');
  langFile = path.resolve(process.env.XONE_TRANSLATIONS ?? managedFile(`Branding/${lang}.json`));
  if (!fs.existsSync(langFile)) throw new Error(`language file not found: ${langFile} (set XONE_TRANSLATIONS)`);
}

const manifest = YAML.parse(fs.readFileSync(path.join(root, 'shots/manifest.yml'), 'utf8'));
const all = manifest.shots ?? [];
const ids = new Set();
for (const s of all) {
  if (ids.has(s.id)) throw new Error(`duplicate shot id ${s.id}`);
  ids.add(s.id);
}
const wanted = all.filter(
  (s) =>
    (!onlySource || s.source === onlySource) &&
    (!lang || s.source === 'app') &&
    (prefixes.length === 0 || prefixes.some((p) => s.id === p || s.id.startsWith(p.replace(/\/?$/, '/')))),
);
const themesOf = (s) => (s.themes ?? ['dark', 'light']).filter((t) => !onlyTheme || t === onlyTheme);
if (wanted.length === 0) {
  console.log('no shots match');
  process.exit(0);
}

const failures = [];
const toWebp = async (png, theme, id) => {
  const out = path.join(assets, theme, id + '.webp');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await sharp(png).webp({ quality: 90, effort: 5 }).toFile(out);
};

// ── remote ──────────────────────────────────────────────────────────────────────────
// The phone page of XONE Studio Remote, served by the app repo's stand-in app
// (the script in src/web/remote/mock) and shot at phone size. Each site theme wears the
// matching app theme (Studio Dark / Studio Light) unless args.theme names one per theme.
// The stand-in reads the raw theme files and upstream device names; the desktop sends its themes
// as worn (with the accent) and calls built-in devices by their short names (DeviceTitles.Short).
// So it runs from a copy that reads the themes shots/app writes with the shots' accent
// (scene remotethemes) and names built-in devices by their short names ("Volt").
const appHarness = path.join(root, 'shots/app/XoneDocsShots.csproj');
const buildHarness = (project) => {
  const build = spawnSync('dotnet', ['build', project, '-v', 'q', '--nologo', `-p:XoneAppRepo=${appRepo}`, ...(nativeDir ? [`-p:NotaNativeDir=${nativeDir}`] : [])], { stdio: 'inherit' });
  if (build.status !== 0) throw new Error('harness build failed');
};
const remote = wanted.filter((s) => s.source === 'remote' && themesOf(s).length);
if (remote.length) {
  const mockDir0 = path.join(appRepo, 'src/web/remote/mock');
  const mockScript = path.join(mockDir0, (fs.existsSync(mockDir0) ? fs.readdirSync(mockDir0) : []).find((f) => f.endsWith('-mock.mjs')) ?? 'mock.mjs');
  let mock, base = process.env.XONE_REMOTE_MOCK;
  if (!base) {
    if (!fs.existsSync(mockScript)) throw new Error(`stand-in app not found at ${mockScript} (set XONE_REPO)`);
    buildHarness(appHarness);
    const themesOut = path.join(cache, 'remote-themes');
    const data = path.join(cache, 'data-remote');
    fs.mkdirSync(data, { recursive: true });
    const job = path.join(cache, 'job-remote-themes.json');
    fs.writeFileSync(job, JSON.stringify({ out: cache, theme: 'dark', shots: [{ id: 'remote-themes', scene: 'remotethemes', args: {} }] }));
    const run = spawnSync('dotnet', ['run', '--no-build', '--project', appHarness, '--', job], {
      encoding: 'utf8', env: { ...process.env, NOTA_DATA_DIR: data, XONE_REMOTE_THEMES_OUT: themesOut },
    });
    if (!fs.existsSync(path.join(themesOut, 'studio-dark.json'))) throw new Error('remote themes not written: ' + (run.stdout ?? '').slice(-500));
    const mockDir = path.dirname(mockScript);
    const copy = path.join(cache, 'stand-in.mjs');
    fs.writeFileSync(copy, fs.readFileSync(mockScript, 'utf8')
      .replace(/const here = [^\n]*\n/, `const here = ${JSON.stringify(mockDir)};\n`)
      .replace(/const themesDir = [^\n]*\n/, `const themesDir = ${JSON.stringify(themesOut)};\n`)
      .replace(/'Nota ([A-Z][\w -]*)'/g, "'$1'"));
    const port = 7799;
    mock = spawn(process.execPath, [copy], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] });
    process.on('exit', () => mock.kill());
    await new Promise((resolve, reject) => {
      mock.stdout.on('data', (d) => String(d).includes('Stand-in') && resolve());
      mock.on('exit', (code) => reject(new Error(`stand-in app exited (${code})`)));
    });
    base = `http://127.0.0.1:${port}`;
  }
  const { chromium } = await import('playwright').catch(() => import('playwright-core'));
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const s of remote) {
    const a = s.args ?? {};
    for (const theme of themesOf(s)) {
      const ctx = await browser.newContext({
        viewport: { width: a.width ?? 390, height: a.height ?? 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        colorScheme: a.phone ?? theme,
      });
      const page = await ctx.newPage();
      // args.prefs: the phone's own settings (⋯ menu, folds) before the page loads.
      // The phone page's own storage key for its settings (the app's name for it, unchanged).
      if (a.prefs) await page.addInitScript((p) => localStorage.setItem('nota-remote:prefs', JSON.stringify(p)), a.prefs);
      try {
        const worn = a.theme?.[theme] ?? `studio-${theme}`;
        const q = new URLSearchParams({ theme: worn, ...(a.pick ? { pick: a.pick } : {}) });
        await page.goto(`${base}/?${q}#p=1234`);
        await page.getByRole('navigation', { name: 'Screens' }).waitFor();
        if (a.track) {
          await page.getByLabel('Choose the track to play').click();
          await page.getByRole('dialog', { name: 'Play on track' }).getByRole('button', { name: new RegExp(`^${a.track}\\b`) }).click();
        }
        if (a.screen) await page.getByRole('navigation', { name: 'Screens' }).getByRole('button', { name: a.screen, exact: true }).click();
        if (a.menu) await page.getByRole('button', { name: 'Menu', exact: true }).click();
        if (a.transport) await page.getByRole('button', { name: 'Big transport' }).click();
        await page.waitForTimeout(800);
        // args.scroll: 'end' scrolls the screen's grid to its far corner.
        if (a.scroll === 'end') { await page.evaluate(() => document.querySelector('main .scroll')?.scrollTo(1e5, 1e5)); await page.waitForTimeout(300); }
        const png = path.join(cache, 'remote', theme, s.id + '.png');
        fs.mkdirSync(path.dirname(png), { recursive: true });
        await page.screenshot({ path: png });
        await toWebp(png, theme, s.id);
        console.log(`ok     ${s.id}  (remote · ${theme})`);
      } catch (e) {
        failures.push(`${s.id} (${theme})`);
        console.log(`FAILED ${s.id} (${theme}): ${e.message.split('\n')[0]}`);
      }
      await ctx.close();
    }
  }
  await browser.close();
}

// ── app ─────────────────────────────────────────────────────────────────────────────
const app = wanted.filter((s) => s.source === 'app');
// Two harnesses: shots/scripting for the scripting and custom-device scenes, shots/app (the demo
// song) for the rest. Each is built only when one of its scenes is asked for.
const scriptingScenes = new Set(['scripts', 'patch', 'customeditor', 'devicecard']);
const appProjects = [
  ['shots/app/XoneDocsShots.csproj', app.filter((shot) => !scriptingScenes.has(shot.scene))],
  ['shots/scripting/XoneDocsScriptingShots.csproj', app.filter((shot) => scriptingScenes.has(shot.scene))],
];
for (const [projectFile, projectShots] of appProjects) {
  if (!projectShots.length) continue;
  const project = path.join(root, projectFile);
  buildHarness(project);
  for (const theme of ['dark', 'light']) {
    const shots = projectShots.filter((s) => themesOf(s).includes(theme));
    if (!shots.length) continue;
    const out = path.join(cache, theme);
    const data = path.join(cache, `data-${theme}`);
    fs.mkdirSync(out, { recursive: true });
    fs.mkdirSync(data, { recursive: true });
    const job = path.join(cache, `job-${theme}.json`);
    fs.writeFileSync(job, JSON.stringify({ out, theme, shots: shots.map(({ id, scene, args }) => ({ id, scene, args: args ?? {} })) }));
    console.log(`── app · ${theme} · ${shots.length} shot(s)`);
    const run = spawnSync('dotnet', ['run', '--no-build', '--project', project, '--', job], {
      encoding: 'utf8',
      env: { ...process.env, NOTA_DATA_DIR: data, ...(langFile ? { NOTA_UI_LANGUAGE: langFile } : {}) },
    });
    const okIds = new Set();
    for (const line of (run.stdout ?? '').split('\n')) {
      if (line.startsWith('ok ')) okIds.add(line.slice(3).trim());
      else if (line.startsWith('FAILED')) {
        failures.push(`${line.split(' ')[1].replace(/:$/, '')} (${theme})`);
        console.log(line);
      }
    }
    // Text with the upstream name in a frame (shots/app Scenes.Save): the manual must not show it.
    for (const line of (run.stderr ?? '').split('\n')) if (line.startsWith('UPSTREAM-TEXT')) console.log(line.trim());
    if (run.status !== 0) console.log((run.stderr || run.stdout).split('\n').slice(-15).join('\n'));
    for (const s of shots) {
      if (!okIds.has(s.id)) {
        // The harness stopped before this shot (a crash ends the run silently otherwise).
        if (!failures.some((f) => f.startsWith(`${s.id} (`))) failures.push(`${s.id} (${theme}): not rendered`);
        continue;
      }
      await toWebp(path.join(out, s.id + '.png'), theme, s.id);
      console.log(`ok     ${s.id}  (app · ${theme})`);
    }
  }
}

console.log(`${wanted.length} shot(s) · ${failures.length} failed`);
process.exit(failures.length ? 1 : 0);
