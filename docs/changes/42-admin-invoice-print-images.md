# 42 — Keep admin invoice images available for PDF printing

- Keep the logo and stamp URLs available until standalone print windows close, so the browser can access them while generating a PDF.
- Track multiple print windows independently and release image URLs after the preview and all print windows have closed.
- Verify image loading, window cleanup, and multiple print-window leases with focused tests.
