# Wallet pro forma dialog

The wallet pro forma preview now uses the existing Satrap dialog and scoped external CSS. It retains the bilingual document, invoice assets, values, and print action while avoiding generated HTML, inline styles, and inline script handlers. Reopening the same preview continues to use the cached response.

The CSP checker was restored to its exact state at branch base `fd46404`, as requested. Both Nginx configuration files also match that base. The original checker expects the former inline `<style>` block and therefore fails for the new React preview; its result does not verify the new preview's browser behavior.

Verification: wallet receipt tests and TypeScript passed. Browser rendering, print output, and browser CSP behavior still require manual acceptance.
