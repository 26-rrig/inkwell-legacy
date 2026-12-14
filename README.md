# Inkwell

Inkwell is a collaborative writing app built with React, Vite, and Convex.

## Local development

1. Install dependencies with `npm ci`.
2. Set `VITE_CONVEX_URL` in `.env.local` to your Convex deployment's client URL (the `https://...convex.cloud` URL).
3. Run `npm run dev` to start the Vite frontend and Convex development backend.

The app supports password and anonymous authentication through Convex Auth. Before production, review whether anonymous account creation is appropriate for your deployment.

## Deploying to Vercel

1. Deploy the Convex backend to production with `npx convex deploy` and complete the Convex Auth setup for that deployment. Ensure `CONVEX_SITE_URL` is configured in Convex with the deployment's `https://...convex.site` URL.
2. Create a Vercel project from this repository. Vercel uses `vercel.json` to build the Vite app and serve client-side routes.
3. Add `VITE_CONVEX_URL` to the Vercel project's Production (and Preview, if needed) environment variables. Set it to the production Convex client URL (`https://...convex.cloud`), not the site URL.
4. Redeploy after setting the environment variable. The build is `npm run build` and the output directory is `dist`.

The Convex backend is deployed separately from the Vercel frontend. Configure the production and preview Convex deployments independently if you use both.

## License

Copyright (C) 2026 Inkwell contributors.

Inkwell's project source is licensed under GNU GPL version 3 only; see [LICENSE](./LICENSE). If you distribute a build, provide recipients the corresponding source under GPLv3 as required by the license. Third-party dependencies retain their own licenses. The IBM Plex Mono font is licensed under SIL OFL 1.1; its notice is included in `public/licenses/IBM-Plex-Mono-OFL-1.1.txt`.
