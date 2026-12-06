import { expect, it } from '@jest/globals';
import { getApiErrorMessage } from './errorHandler';

it('translates a duplicate campaign title response into Persian', () => {
  expect(
    getApiErrorMessage(
      {
        success: false,
        message: 'Campaign title already exists in this bundle',
        error: { code: 'CAMPAIGN_TITLE_DUPLICATE' },
      },
      'fa'
    )
  ).toBe('عنوان ارسال در این کمپین قبلاً وجود دارد');
});
