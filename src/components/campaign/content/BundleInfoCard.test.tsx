import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, jest } from '@jest/globals';
import { apiService } from '../../../services/api';
import BundleInfoCard from './BundleInfoCard';

jest.mock('../../../contexts/NavigationContext', () => ({
  useNavigation: () => ({ navigate: () => undefined }),
}));
afterEach(() => {
  jest.restoreAllMocks();
});

it('exposes a saved selection failure and hydrates the same bundle after retry', async () => {
  const list = jest.spyOn(apiService, 'listBundles').mockResolvedValue({
    success: true,
    data: {
      items: [{ id: 1, title: 'Other bundle' }],
      pagination: { total_pages: 1 },
    },
  } as any);
  jest
    .spyOn(apiService, 'getBundle')
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValue({
      success: true,
      data: { item: { id: 23, title: 'Recovered selection' } },
    } as any);
  const onBundleChange = jest.fn();
  render(
    <BundleInfoCard
      bundleId={23}
      searchTerm=''
      onSearchTermChange={jest.fn()}
      phase='execution'
      onBundleChange={onBundleChange}
      onPhaseChange={jest.fn()}
      accessToken='token'
      title='Bundle details'
      bundleLabel='Bundle'
      bundlePlaceholder='Choose bundle'
      bundleSearchPlaceholder='Search bundles'
      bundleSearchEmpty='No matching bundles'
      selectedErrorLabel='Failed to load selected bundle'
      selectedRetryLabel='Retry selected bundle'
      phaseLabel='Phase'
      phasePlaceholder='Choose phase'
      phaseTestLabel='Test'
      phaseExecutionLabel='Execution'
      loadingLabel='Loading'
      errorLabel='Loading failed'
      emptyLabel='No bundles'
      createLabel='Create bundle'
    />
  );
  await screen.findByRole('alert');
  expect(onBundleChange).not.toHaveBeenCalled();
  fireEvent.click(
    screen.getByRole('button', { name: 'Retry selected bundle' })
  );
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Bundle' }).textContent).toBe(
      'Recovered selection'
    )
  );
  expect(screen.queryByRole('alert')).toBeNull();
  expect(onBundleChange).toHaveBeenCalledWith(
    23,
    expect.objectContaining({ value: '23', label: 'Recovered selection' })
  );
  expect(list).toHaveBeenCalledTimes(1);
});
