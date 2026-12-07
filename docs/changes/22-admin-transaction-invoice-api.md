# 22 — Typed admin transaction invoice API

## Changes

- Added typed create request, structured invoice response, ordered item, and delete response shapes for the existing backend contract.
- Added authenticated admin service methods for structured invoice create, retrieve, and delete. Relative paths use the shared API URL builder, preserving the `/api/v1` base prefix and standard response envelope.
- Added typed wrappers in the admin payments API used by the transactions page.
- Kept invoice language, custom notes, and override booleans out of the API types.

## Verification

- Service tests verify the create URL, authenticated headers, JSON body, response envelope, missing-invoice error code, conflict error code, and delete URL.
- TypeScript check passes.

The backend source checkout contains routes and migration `0176`; deployment availability is verified separately before live acceptance.
