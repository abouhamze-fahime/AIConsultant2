# AI Consultant

A local Next.js design preview for a founder-led AI consultancy. It includes Home, Services, About, Consultation, Privacy and a custom not-found page.

## Run locally

Use Node.js 24.22.3, as pinned in [.nvmrc](.nvmrc), and npm. In a fresh checkout, run `npm.cmd ci` first. To start the preview from this folder in PowerShell:

```powershell
npm.cmd run dev
```

Open the URL printed after `Ready at`. The default is [http://127.0.0.1:3000](http://127.0.0.1:3000). If that port is in use, run `npm.cmd run dev -- --port 3001` and open the new URL. Stop the server with Ctrl+C.

The development launcher runs Next.js in the same process to support Windows sessions that restrict child processes. Use `npm` in place of `npm.cmd` on macOS or Linux.

For a production-mode preview, run `npm.cmd run build` first, then `npm.cmd start`.

```powershell
npm.cmd run check
```

The check runs ESLint, TypeScript and the production build. The design preview runs without credentials. Use sample details in the consultation form. It validates in the browser.

The original handover is in [document](document). The [design preview notes](document/design-preview.md) record source decisions, generated photos and verification.

[Desktop home preview](document/preview/home-desktop.png) · [Mobile home preview](document/preview/home-mobile.png) · [Services preview](document/preview/services-desktop.png)
