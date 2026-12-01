import React, { useEffect, useRef, useState } from 'react';
import { Package } from 'lucide-react';
import Card from '../../ui/Card';
import FormField from '../../ui/FormField';
import { useNavigation } from '../../../contexts/NavigationContext';
import type { BundleOption } from './useBundles';
import { useCampaignBundlePages } from './useCampaignBundlePages';

interface BundleInfoCardProps {
  bundleId: number | null | undefined;
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  phase: string | undefined;
  onBundleChange: (value: number | null, bundle?: BundleOption) => void;
  onPhaseChange: (value: string) => void;
  accessToken: string | null;
  title: string;
  bundleLabel: string;
  bundlePlaceholder: string;
  bundleSearchPlaceholder: string;
  bundleSearchEmpty: string;
  selectedErrorLabel: string;
  selectedRetryLabel: string;
  phaseLabel: string;
  phasePlaceholder: string;
  phaseTestLabel: string;
  phaseExecutionLabel: string;
  loadingLabel: string;
  errorLabel: string;
  emptyLabel: string;
  createLabel: string;
}

const BundleInfoCard: React.FC<BundleInfoCardProps> = ({
  bundleId,
  searchTerm,
  onSearchTermChange,
  phase,
  onBundleChange,
  onPhaseChange,
  accessToken,
  title,
  bundleLabel,
  bundlePlaceholder,
  bundleSearchPlaceholder,
  bundleSearchEmpty,
  selectedErrorLabel,
  selectedRetryLabel,
  phaseLabel,
  phasePlaceholder,
  phaseTestLabel,
  phaseExecutionLabel,
  loadingLabel,
  errorLabel,
  emptyLabel,
  createLabel,
}) => {
  const { navigate } = useNavigation();
  const {
    options,
    selected,
    loading,
    failed,
    hasMore,
    load,
    selectedFailed,
    selectedLoading,
    retrySelected,
  } = useCampaignBundlePages(accessToken, bundleId, searchTerm);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const hasNoBundles =
    !searchTerm.trim() && !loading && !failed && options.length === 0;
  const lastHydratedBundleRef = useRef<string | null>(null);
  useEffect(() => {
    if (!bundleId || !selected) return;
    const key = JSON.stringify(selected);
    if (key === lastHydratedBundleRef.current) return;
    lastHydratedBundleRef.current = key;
    onBundleChange(bundleId, selected);
  }, [bundleId, selected, onBundleChange]);

  const phaseOptions = [
    { value: 'execution', label: phaseExecutionLabel },
    { value: 'test', label: phaseTestLabel },
  ];

  return (
    <Card>
      <div className='space-y-4'>
        <h3 className='text-lg font-medium text-gray-900 flex items-center gap-1'>
          <Package className='h-5 w-5 text-primary-600' />
          {title}
        </h3>

        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
          <div>
            <div
              className='relative'
              onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget))
                  setOpen(false);
              }}
              onKeyDown={event => {
                if (event.key === 'Escape') {
                  setOpen(false);
                  trigger.current?.focus();
                }
              }}
            >
              <label htmlFor='bundleId' className='block text-sm'>
                {bundleLabel}
              </label>
              <button
                id='bundleId'
                type='button'
                ref={trigger}
                aria-expanded={open}
                className='w-full rounded border p-2 text-start'
                onClick={() => setOpen(!open)}
              >
                {selected?.label ||
                  (bundleId ? String(bundleId) : bundlePlaceholder)}
              </button>
              {open && (
                <div
                  className='absolute z-10 w-full max-h-48 overflow-y-auto rounded border bg-white shadow'
                  onScroll={event => {
                    const list = event.currentTarget;
                    if (
                      hasMore &&
                      !loading &&
                      !failed &&
                      list.scrollTop + list.clientHeight >=
                        list.scrollHeight - 8
                    )
                      void load();
                  }}
                >
                  <input
                    type='search'
                    value={searchTerm}
                    onChange={event => onSearchTermChange(event.target.value)}
                    placeholder={bundleSearchPlaceholder}
                    aria-label={bundleSearchPlaceholder}
                    dir='auto'
                    className='sticky top-0 w-full border-b bg-white px-3 py-2 text-start focus:outline-none focus:ring-2 focus:ring-primary-500'
                  />
                  {options.map(option => (
                    <button
                      type='button'
                      key={option.value}
                      className='block w-full px-3 py-2 text-start hover:bg-gray-100 focus:bg-gray-100'
                      aria-pressed={option.value === String(bundleId)}
                      onClick={() => {
                        onBundleChange(Number(option.value), option);
                        setOpen(false);
                        trigger.current?.focus();
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                  {loading && (
                    <p role='status' className='p-2'>
                      {loadingLabel}
                    </p>
                  )}
                  {failed && (
                    <button
                      type='button'
                      className='p-2 text-red-700'
                      onClick={() => void load()}
                    >
                      {errorLabel} ↻
                    </button>
                  )}
                  {!loading && !failed && options.length === 0 && (
                    <p className='p-2' role='status'>
                      {searchTerm.trim() ? bundleSearchEmpty : emptyLabel}
                    </p>
                  )}
                </div>
              )}
            </div>

            {selectedLoading && (
              <p role='status' className='mt-2 text-sm'>
                {loadingLabel}
              </p>
            )}
            {selectedFailed && (
              <div role='alert' className='mt-2 text-sm text-red-700'>
                <p>{selectedErrorLabel}</p>
                <button
                  type='button'
                  onClick={retrySelected}
                  disabled={selectedLoading}
                  className='underline'
                >
                  {selectedRetryLabel}
                </button>
              </div>
            )}
            {hasNoBundles && (
              <div className='mt-3 rounded-lg border border-primary-200 bg-primary-50 px-3 py-2'>
                <p className='text-sm text-primary-700'>{emptyLabel}</p>
                <button
                  type='button'
                  onClick={() => navigate('/dashboard/bundles/new')}
                  className='mt-2 inline-flex items-center text-sm font-semibold text-primary-700 transition hover:text-primary-800 hover:underline underline-offset-2'
                >
                  {createLabel}
                </button>
              </div>
            )}
          </div>

          <div>
            <FormField
              id='phase'
              label={phaseLabel}
              type='select'
              options={phaseOptions}
              value={phase || ''}
              onChange={onPhaseChange}
              required
              placeholder={phasePlaceholder}
            />
          </div>
        </div>
      </div>
    </Card>
  );
};

export default BundleInfoCard;
