# Pro forma CSP style hash

The CSP check expected indentation that the pro forma template does not contain, so it failed before checking policy hashes. Updated the checker to locate the existing `<style>` block and refreshed the matching SHA-256 hash in both Nginx CSP policies. The policy remains restrictive and unchanged apart from the corrected hash.

Verification: `npm run security:check` passes and reports the expected style hash.
