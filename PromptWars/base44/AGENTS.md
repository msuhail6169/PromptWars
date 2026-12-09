# Base44 agent integration contract

This folder documents the server-side agent responsibilities. The runnable local server implementation lives in `server/workflow.js` and `server/matching.js`.

When moving this project into a Base44 app:
- Move agent orchestration into Base44 server functions.
- Replace local JSON persistence with Base44 managed entities.
- Never query all found-item entities from the browser.
- Use a server function to investigate and return only redacted candidates.
- Store photos in private Base44 storage and expose them only through authorised signed access.
- Enforce authentication and admin permissions on every mutation.
- Keep Gemini credentials in server-side secrets.

## Agents
1. Intake Agent: validates and structures user-provided lost item information.
2. Vision Agent: calls server-side vision model and stores visible image attributes.
3. Detective Agent: ranks found records using hybrid evidence matching.
4. Verification Agent: issues private ownership questions and evaluates answers server-side.
5. Recovery Agent: records admin decision, coordinates collection, and closes the case.

Agents must exchange structured objects and append real audit events. Do not represent a sequential function pipeline as independent autonomous models unless each agent actually performs its assigned task.
