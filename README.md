# Berim Date / بریم دیت

An English/Persian romantic gifting app with playable Three.js worlds, a five-step gift builder, persistent share links, scheduled unlocking and private recipient replies.

## Play

Open a sample or a received gift, then open its envelope. Move with WASD, arrow keys or the on-screen direction pad. Drag the scene to turn the camera. Switch between third-person and first-person views. Follow the golden marker and press E (or the interaction button) within two metres to discover a message. Reading pauses movement; returning preserves your position. The proposal's final waypoint opens the question.

The seven settings are Paris, a road trip, a night train, letters, bunny letters, a kitten card and a proposal garden. These are browser-based miniature 3D environments, not a headset/WebXR implementation. Navigation has world bounds and collision against major buildings, train carriages and furniture; smaller decorative objects are not all colliders.

## Stack

React 19, TypeScript, Three.js, Vinext/Vite, Cloudflare Workers, Drizzle and D1. All illustrations and 3D geometry are authored in source; no reference-site code or media is copied.

## Run locally

Requires Node 24 and npm.

```sh
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_woozy_pepper_potts.sql
npm run dev -- --port 3007
```

Apply the migration once per fresh local database. Visit http://127.0.0.1:3007.

## Verify

```sh
npx tsc --noEmit
node --experimental-strip-types tests/navigation.mjs
node tests/api-smoke.mjs
npm run build
```

The API smoke test requires the local server and writes synthetic test gifts into the local database. It checks validation, access control, concurrent replies and scheduled unlocking. Browser QA covers movement in all four directions, proximity interaction, position retention, camera switching and touch look on a mobile viewport.

## Privacy and delivery

Gift links are bearer links: anyone holding one can open it after its scheduled date. Owner response keys are separate and stored as SHA-256 hashes on the server. Save the private response link; there is no account recovery. Drafts and the local gift index are stored in the browser, while published gifts and replies are stored in D1. Uploaded photos are resized before saving. Songs open their HTTPS provider link; ambient audio is synthesized locally.

No payment processing, automated email delivery, headset VR or production abuse-rate limiting is configured. Sites hosting is owner-private by default; public recipient access requires a deliberate hosting access change. The existing hosting manifest refers to the owner's registered Site and should be replaced when deploying an independent copy.
