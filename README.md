# AI Consultant

A local Next.js design preview for a founder-led AI consultancy. It includes Home, Services, About, Consultation, Privacy and a custom not-found page.

## Run locally

Use Node.js 24.22.3, as pinned in [.nvmrc](.nvmrc), and npm. In a fresh checkout, run `npm.cmd ci` first. To start the preview from this folder in PowerShell:

```powershell
npm.cmd run dev
```

Open the URL printed after `Ready at`. The default is [http://127.0.0.1:3000](http://127.0.0.1:3000). If that port is in use, run `npm.cmd run dev -- --port 3002` and update `SITE_URL` in `.env.local` to match before testing the form. Stop the server with Ctrl+C.

The development launcher runs Next.js in the same process to support Windows sessions that restrict child processes. Use `npm` in place of `npm.cmd` on macOS or Linux.

For a production-mode preview, run `npm.cmd run build` first, then `npm.cmd start`.

```powershell
npm.cmd run check
```

The check runs ESLint, TypeScript and the production build. The design preview runs without credentials and can validate a sample form in the browser.

## Supabase consultation test

1. Apply the [consultation migration](supabase/migrations/20261127000100_consultation_workflow.sql) to your Supabase test project. It creates `public.consultation_requests`, `public.notification_jobs` and the private database function that writes to both in one transaction. In the dashboard you can run the file in the SQL Editor. For a CLI-managed project, apply it with the existing migration workflow. [Supabase migration guide](https://supabase.com/docs/guides/deployment/database-migrations)
2. Copy [.env.example](.env.example) to `.env.local` and make your edits in `.env.local`, which Next.js loads and Git ignores. Set `SUPABASE_URL` to the project URL and `SUPABASE_SECRET_KEY` to its server-side secret key. A legacy `SUPABASE_SERVICE_ROLE_KEY` also works. [Supabase API key guide](https://supabase.com/docs/guides/api/api-keys)
3. Use `SITE_ENV=local` and set `SITE_URL` to the local address you open in the browser, including the port. Restart `npm.cmd run dev` and open `/consultation`. Enter fictional details and choose **Save sample request**. Confirm the row in the Supabase table editor.

This integration is enabled for local testing. The notification job stays pending until the email workflow is implemented. Production collection requires the privacy, abuse protection, and operational work in the handover.

The original handover is in [document](document). The [design preview notes](document/design-preview.md) record source decisions, generated photos and verification.

[Desktop home preview](document/preview/home-desktop.png) · [Mobile home preview](document/preview/home-mobile.png) · [Services preview](document/preview/services-desktop.png)
