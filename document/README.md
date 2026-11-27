# AI consulting website

This repository contains the local Next.js starter and the approved project specifications. [AGENTS.md](AGENTS.md) lists the source documents and implementation order.

## Run locally

Use Node.js **24.22.3**, pinned in [.nvmrc](.nvmrc), and its bundled npm **11.19.1**. Exact dependency versions are recorded in [package.json](package.json) and [package-lock.json](package-lock.json).

If this Windows workspace has the portable Node copy from setup, run these commands from the project root to use it in your current PowerShell session.

```powershell
$nodeDirectory = Join-Path (Get-Location) '.local-tools\node-v24.22.3-win-x64'
$env:Path = "$nodeDirectory;$env:Path"
$env:npm_config_prefix = $nodeDirectory
$env:npm_config_cache = Join-Path (Get-Location) '.local-tools\npm-cache'
```

With Node on the path, install dependencies and start the development server.

```powershell
node --version
npm.cmd --version
npm.cmd ci
npm.cmd run dev
```

Open [the local starter](http://127.0.0.1:3000). Stop the server with `Ctrl+C`. On macOS or Linux, use `npm` in place of `npm.cmd`.

The starter runs without credentials. [.env.example](.env.example) lists the configuration planned in Documents 12–16. When wiring the backend, copy it to an ignored `.env.local` and use only local or isolated test service settings.

## Verify changes

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```

`npm.cmd run check` runs all three in order. Use `npm.cmd ci` followed by `npm.cmd run check` for reproducible checks. To serve a successful production build locally, stop the development server and run `npm.cmd run start`.

ESLint 10 loads the Next.js, React Hooks, and TypeScript rules directly. The shared Next.js preset in this release resolves plugins whose declared peer ranges stop at ESLint 9.

## Version sources

- [Next.js 16.4.6 release](https://github.com/vercel/next.js/releases/tag/v16.4.6) and [Next.js ESLint configuration](https://nextjs.org/docs/app/api-reference/config/eslint)
- [Node.js 24.22.3 release](https://nodejs.org/en/blog/release/v24.22.3) and [Vercel Node.js runtime versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)
- [React 19.3.1 release](https://github.com/facebook/react/releases/tag/v19.3.1) and [Tailwind CSS Next.js integration](https://tailwindcss.com/docs/installation/framework-guides/nextjs)
