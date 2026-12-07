# Pro forma CSP check

The CSP checker now finds the pro forma `<style>` block without requiring leading indentation. The Nginx configuration changes from the original commit have been reverted at the user's request.

The security check reports a mismatch against the original configured hash. Additionally, the checker hashes template source containing `${asset}`, which differs from the rendered stylesheet; a passing source hash alone would not verify browser behavior. The pro forma CSP issue requires further investigation without changing configuration files.
