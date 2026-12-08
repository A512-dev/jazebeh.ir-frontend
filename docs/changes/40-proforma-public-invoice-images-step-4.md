# 40 — Remove public pro forma invoice images (Step 4)

## Completed

- Removed the logo and stamp from the customer pro forma preview and tightened the header and signature spacing to fit the removed images.
- Deleted `public/assets/invoice-logo.png` and `public/assets/invoice-stamp.png`. Kept `public/assets/invoice-font.otf`, which remains in use by the pro forma and admin invoice editor.
- Searched the repository for the removed asset paths and copied asset URLs; no runtime references remain.

## Release action

- The deployed static origin and CDN are not configured in this checkout. During release, remove the old logo and stamp copies from the deployed static origin and invalidate their CDN URLs. Confirm both old public URLs no longer return files.

## Checks

- Pending Step 5 verification.

## Commit

- Pending user confirmation after Step 4 review.
