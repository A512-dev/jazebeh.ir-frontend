# Pro forma CSP check

The changes to the CSP checker and Nginx configuration from the original commit were reverted at the user's request. All three files match the branch base.

The checker expects an inline pro forma style block and fails after the preview was converted to React and external CSS. Browser CSP and print behavior remain to be verified. See change note 25.
