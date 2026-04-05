# TODO: Fix ChunkLoadError in app/layout.js

## Steps:
- [x] Step 1: Update next.config.js with experimental config and webpack chunkLoadTimeout.
- [x] Step 2: Update app/layout.tsx to wrap Navigation and PostHogProvider in Suspense.
- [x] Step 3: Clear .next cache and node_modules/.cache, reinstall deps if needed.
- [x] Step 4: Run `npm run dev` and test http://localhost:3000.
- [x] Step 5: Verify no ChunkLoadError, check Network tab for fast chunk loads.

