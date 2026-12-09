# Managed entity contract

Suggested Base44 entities and fields. Apply restrictive permissions server-side.

## LostReport
- id, caseNumber, ownerUserId, contact, itemName, category, color, description, brand
- location, dateLost, timeLost, imageFile, visionAttributes
- status, createdAt

## FoundItem (private)
- id, itemName, category, color, description, brand, imageFile, visionAttributes
- privateDetails, foundLocation, heldAt, collectionPoint
- finderUserId, finderContact, status, createdAt
- claimCaseId, claimantUserId, claimStatus, attempts

## MatchCandidate
- id, lostReportId, foundItemId, score, evidence, concerns, status, createdAt

## VerificationAttempt
- id, matchCandidateId, claimantUserId, attemptNumber, result, createdAt
- Never store plain-text answers in a publicly readable entity.

## CaseEvent
- id, lostReportId, eventType, title, detail, actor, createdAt

## RecoveryClaim
- id, matchCandidateId, adminUserId, decision, collectionPointReleased, decidedAt

## Permissions
- LostReport: owner can read own report; admin can read all.
- FoundItem: admin and authorised server functions only; no ordinary user list/read access.
- MatchCandidate: owner can read only redacted candidate fields for own case.
- VerificationAttempt: server/admin only.
- CaseEvent: owner can read events for own case; server writes events.
- RecoveryClaim: admin/server only.
