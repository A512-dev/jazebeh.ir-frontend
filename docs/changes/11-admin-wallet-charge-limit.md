# Admin wallet charge limit

- Increase the admin frontend maximum charge amount before tax from 1 billion to 2 billion Toman. The existing 10% tax calculation and confirmation flow remain unchanged.
- Derive English and Persian range messages and placeholders from the same constants used by validation.
- The inspected backend still limits both admin charge and preview `amount_with_tax` to 1 billion Toman. Amounts above that tax-inclusive limit will be rejected until the backend is updated; the frontend test mocks the API.
