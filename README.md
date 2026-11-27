# Aquib Shakeel — Portfolio

A responsive portfolio built with Nuxt 4.7, Vue 3, and TypeScript. Content comes from `Aquib_Resume_2026.pdf`.

TypeScript 7.0.2 is installed for the project. Vue's template checker still needs the TypeScript 6 compiler API, so `typescript-vue` supplies TypeScript 6.0.3 specifically to `vue-tsc` through its [supported compiler-path option](https://github.com/vuejs/language-tools/blob/master/packages/tsc/README.md). `npm run typecheck` prepares Nuxt and runs this compatibility wrapper.

## Run locally

Use Node.js 24.15+ (or 22.22.3+). A compatible Node 24 runtime is also installed as a development dependency and used by npm scripts.

```sh
npm install
npm run dev
```

On Windows PowerShell, use `npm.cmd` if execution policy blocks `npm.ps1`. The development server prints its local URL, normally `http://localhost:3000`.

## Verify and build

```sh
npm run typecheck
npm run build
npm run test:e2e
npm run preview
```

The browser tests use an installed Google Chrome and launch the production server on port 4173. They check desktop and mobile layouts, project filters, keyboard interaction and focus restoration, experience expansion, the resume download, route navigation, reduced motion, and automated WCAG accessibility checks.

Production output is in `.output/`. Deploy it to a Nuxt/Nitro-compatible Node host and run `node .output/server/index.mjs` with a supported Node version. The home and Playground pages are prerendered during the build.

## Update the portfolio

- `app/data/portfolio.ts`: profile, projects, experience, and skills.
- `public/Aquib_Resume_2026.pdf`: downloadable resume.
- `app/assets/css/main.css`: palette, layout, responsive styles, transitions, and reduced-motion support.
- `app/components/ProjectVisual.vue`: illustrative concept art, labeled as such rather than presented as project screenshots.

Fonts are bundled locally; the portfolio does not depend on a third-party font service.

## Add Playground games

The `/playground` page starts with an empty collection. Add game routes under `app/pages/playground/` and register them in `app/data/playground.ts`:

```ts
{
  id: 'your-game',
  title: 'Your game',
  description: 'A short description.',
  path: '/playground/your-game',
  category: 'Puzzle',
}
```

The collection lives at `app/pages/playground/index.vue`, leaving sibling routes ready for standalone games. The collection displays registered games automatically.

## Validation notes

- The production build and TypeScript check pass. The rebuilt server was checked over HTTP for the home page, Playground, custom 404, resume PDF, and favicon.
- Ten desktop/mobile Chrome checks passed, including automated accessibility checks. The two remaining checks exposed a server timing-module packaging issue. Profiling is now explicitly disabled and the repaired 404 was verified over HTTP; a full browser rerun was not authorized.
- On Windows, Nuxt/Nitro emits a cache-driver resolution warning during prerendering. The generated production server contains no reference to that local file URL.
- The dependency audit reported nine moderate advisories in the Nuxt/Nitro archive/glob build dependency chain. Those packages are absent from the generated production server's dependency manifest.
