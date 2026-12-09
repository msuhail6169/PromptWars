# Lost & Found Detective

A privacy-first Lost & Found application. People describe what they lost; the system searches private found-item reports and returns only redacted candidate information. Ownership is verified before handover.

## Included
- React + Vite frontend
- Node.js server-side API
- Private found-item records (never exposed through a public listing endpoint)
- Lost and found reports with optional image uploads
- Hybrid matching (normalised exact text, token overlap, attributes, soft location/time signals)
- Optional Gemini server-side image understanding
- Five cooperating workflow agents (intake, vision, detective, verification, recovery)
- Verification attempt limit and admin handover decision
- Open-case rematching when a new found report arrives
- Case timeline and admin console

## Run locally
1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env`.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open http://localhost:5173.

The app works without a Gemini key using deterministic text/metadata analysis. To enable actual image understanding, set `GEMINI_API_KEY` in `.env`. The key is used only by the server and must never be added to frontend code.

## Admin access
Set a strong `ADMIN_TOKEN` in `.env`. In the app, open Admin and enter that token. The default token is intentionally not secure and must be changed before deployment.

## Important deployment/security notes
This repository is a self-contained runnable implementation, not a direct export of a Base44 project's private SDK wiring. The `base44/` directory contains the agent workflow and entity contract intended to be moved into Base44 server functions if deploying there. Do not deploy the local JSON-file store as a multi-user production database. Replace `server/store.js` with Base44 managed entities and enforce server-side entity permissions / row-level access. Protect uploads with private storage and signed URLs in production. Add real user authentication before public deployment.

## Matching behaviour
A strong text match is not rejected solely because a category was selected incorrectly or a location differs. Missing values are neutral rather than negative. Scores are evidence-ranking scores, not probabilities of ownership.

## Folder map
- `src/`: React interface
- `base44/`: server-side agent workflow and entity definitions
- `server/`: local API, matching, storage and persistence
