# Numeric input review corrections (findings 1, 2 and 4)

- Wallet normalization validates complete thousands grouping before removing commas. Malformed comma-decimal and grouping input stays visible and fails the existing digits-only payment validation. Recognized digit insertions/deletions can reflow formatter-generated commas, and valid grouped/localized clipboard text can replace selected digits without changing its numeric meaning. Invalid edits do not reuse an earlier payable amount.
- Report capacity parsing checks the exact decimal coefficient and exponent before conversion to Number. Fractional values that floating-point conversion would round to an integer are rejected. Zero, the safe maximum, and exact whole-number forms such as 1.0, 1e3 and 1000e-3 remain supported. Exponent expansion is bounded before allocating zeros.
- Wallet grouping now uses a linear pass instead of a lookahead regex. Large values are retained without truncation and still fail the maximum-amount check; they cannot become valid smaller payments through clipping. Formatting 100,000 digits measured about 4 ms on this machine, versus about 6 seconds for the previous regex.

Verification: 387 tests passed across 57 suites. Regression coverage includes malformed/localized grouping, digit edits, caret placement, partial clipboard replacement, oversized input, precision-loss examples, safe boundaries, and exact exponent/decimal forms. TypeScript, changed-file ESLint, Prettier, and git diff --check passed. A separate deterministic check compared the capacity parser against a BigInt rational reference on 2,000 cases.

No backend changes were required. Existing staged changes were preserved; no files were staged and no commits were made.
