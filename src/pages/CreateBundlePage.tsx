import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { useNavigation } from '../contexts/NavigationContext';
import { useToast } from '../hooks/useToast';
import { useAuth } from '../hooks/useAuth';
import { ROUTES } from '../config/routes';
import {
  createCampaignCreationDraft,
  prepareCampaignCreationDraft,
} from '../utils/campaignCreationDraft';
import { getBundlesCopy } from './bundles/translations';
import BundleFormHeader from './bundles/components/BundleFormHeader';
import BundleInfoSection from './bundles/components/BundleInfoSection';
import BundleFormActions from './bundles/components/BundleFormActions';
import BundleTestCustomerSection from './bundles/components/BundleTestCustomerSection';
import { useCreateBundleForm } from './bundles/hooks/useCreateBundleForm';
import { useUrlValidation } from '../components/campaign/content/useUrlValidation';
import { contentI18n } from '../components/campaign/content/contentTranslations';
import { CreateBundleResponse } from '../types/bundle';
import { CampaignData } from '../types/campaign';
import Button from '../components/ui/Button';
import {
  clearDraftRecovery,
  loadDraftRecoveries,
  saveDraftRecovery,
} from '../utils/campaignDraftRecovery';
import {
  BUNDLE_LEGACY_JOB_VALUE,
  BUNDLE_TOAST_DURATION_MS,
} from './bundles/utils';
import { resetBundlesCache } from '../components/campaign/content/useBundles';

const CreateBundlePage: React.FC = () => {
  const { language } = useLanguage();
  const { navigate } = useNavigation();
  const { user } = useAuth();
  const { showError, showSuccess } = useToast();
  const lastShownSubmitErrorRef = useRef<string | null>(null);
  const creationInFlightRef = useRef(false);
  const userUuid = user?.uuid;
  const [pendingDraft, setPendingDraft] = useState<CampaignData | null>(
    () => loadDraftRecoveries(userUuid, 'bundle').create || null
  );
  const [recoveryIsVolatile, setRecoveryIsVolatile] = useState(false);
  useEffect(() => {
    setPendingDraft(loadDraftRecoveries(userUuid, 'bundle').create || null);
    setRecoveryIsVolatile(false);
  }, [userUuid]);
  const copy = useMemo(() => getBundlesCopy(language), [language]);
  const contentCopy =
    contentI18n[language as keyof typeof contentI18n] || contentI18n.en;
  const isAgency = user?.account_type === 'marketing_agency';

  const { values, errors, submitError, submitting, setFieldValue, submit } =
    useCreateBundleForm({
      copy,
    });

  const { linkError, handleLinkChange, clearError, validateUrl } =
    useUrlValidation(
      values.link,
      values.insertLink,
      contentCopy.linkInvalidUrl
    );

  useEffect(() => {
    if (submitError && lastShownSubmitErrorRef.current !== submitError) {
      lastShownSubmitErrorRef.current = submitError;
      showError(submitError, BUNDLE_TOAST_DURATION_MS);
    }
  }, [showError, submitError]);

  const handleBack = () => navigate('/dashboard/bundles');

  const validateLinkBeforeSubmit = () => {
    if (
      values.insertLink &&
      (!values.link.trim() || !validateUrl(values.link))
    ) {
      showError(
        linkError || contentCopy.linkInvalidUrl,
        BUNDLE_TOAST_DURATION_MS
      );
      return false;
    }

    return true;
  };

  const getCreatedBundleId = (bundle: CreateBundleResponse): number | null => {
    const bundleId = bundle.bundle_id ?? bundle.id;
    return typeof bundleId === 'number' && bundleId > 0 ? bundleId : null;
  };

  const buildCampaignDraft = (bundleId: number) =>
    createCampaignCreationDraft({
      segment: {
        campaignTitle: '',
        level1: '',
        level2s: [],
        level3s: [],
        platform: 'sms',
        bundleId,
        jobCategory: isAgency
          ? values.jobCategory.trim()
          : BUNDLE_LEGACY_JOB_VALUE,
        job: isAgency ? values.job.trim() : BUNDLE_LEGACY_JOB_VALUE,
      },
      content: {
        insertLink: values.insertLink,
        link: values.insertLink ? values.link.trim() : '',
        shortLinkDomain:
          values.insertLink && values.shortLinkDomain?.trim()
            ? values.shortLinkDomain.trim()
            : null,
        text: '',
      },
    });

  const handleSaveAndCreateCampaign = async () => {
    if (creationInFlightRef.current) return;
    if (pendingDraft) {
      if (!window.confirm(copy.messages.confirmRetryDraftReplacement)) return;
      if (prepareCampaignCreationDraft(pendingDraft)) {
        clearDraftRecovery(userUuid, 'bundle', 'create');
        window.location.href = ROUTES.CAMPAIGN_CREATION.path;
      } else {
        showError(
          copy.messages.createdDraftSaveFailed,
          BUNDLE_TOAST_DURATION_MS
        );
      }
      return;
    }
    lastShownSubmitErrorRef.current = null;
    if (!validateLinkBeforeSubmit()) {
      return;
    }

    creationInFlightRef.current = true;
    let createdBundle: CreateBundleResponse | null;
    try {
      createdBundle = await submit();
    } finally {
      creationInFlightRef.current = false;
    }
    if (!createdBundle) {
      return;
    }

    const bundleId = getCreatedBundleId(createdBundle);
    if (!bundleId) {
      showError(copy.messages.missingBundleId, BUNDLE_TOAST_DURATION_MS);
      return;
    }

    resetBundlesCache();
    const draft = buildCampaignDraft(bundleId);
    const savedRecovery = saveDraftRecovery(
      userUuid,
      'bundle',
      'create',
      draft
    );
    if (prepareCampaignCreationDraft(draft) === false) {
      setPendingDraft(draft);
      setRecoveryIsVolatile(!savedRecovery);
      showError(copy.messages.createdDraftSaveFailed, BUNDLE_TOAST_DURATION_MS);
      return;
    }
    clearDraftRecovery(userUuid, 'bundle', 'create');
    window.location.href = ROUTES.CAMPAIGN_CREATION.path;
  };

  const handleSave = async () => {
    if (creationInFlightRef.current || pendingDraft) return;
    lastShownSubmitErrorRef.current = null;
    if (!validateLinkBeforeSubmit()) {
      return;
    }
    creationInFlightRef.current = true;
    let createdBundle: CreateBundleResponse | null;
    try {
      createdBundle = await submit();
    } finally {
      creationInFlightRef.current = false;
    }
    if (!createdBundle) {
      return;
    }
    const bundleId = getCreatedBundleId(createdBundle);
    if (!bundleId) {
      showError(copy.messages.missingBundleId, BUNDLE_TOAST_DURATION_MS);
      return;
    }

    resetBundlesCache();
    showSuccess(copy.messages.createSuccess, BUNDLE_TOAST_DURATION_MS);
    navigate(`/dashboard/bundles/detail?id=${bundleId}`);
  };

  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8'>
        <BundleFormHeader copy={copy} onBack={handleBack} />

        {pendingDraft ? (
          <section className='rounded-lg border border-red-200 bg-red-50 p-5'>
            <p role='alert' className='text-red-700'>
              {copy.messages.createdDraftSaveFailed}
              {recoveryIsVolatile && ` ${copy.messages.recoveryNotSaved}`}
            </p>
            <p className='mt-2 text-sm'>ID: {pendingDraft.segment.bundleId}</p>
            <Button className='mt-4' onClick={handleSaveAndCreateCampaign}>
              {copy.messages.retryDraft}
            </Button>
            <Button
              className='mt-4 ms-3'
              variant='outline'
              onClick={() => {
                clearDraftRecovery(userUuid, 'bundle', 'create');
                setPendingDraft(null);
                setRecoveryIsVolatile(false);
              }}
            >
              {copy.messages.dismissRecovery}
            </Button>
          </section>
        ) : (
          <>
            <BundleInfoSection
              copy={copy}
              values={values}
              errors={errors}
              linkError={linkError}
              onTitleChange={value => setFieldValue('title', value)}
              onObjectiveChange={value => setFieldValue('objective', value)}
              onPersonaChange={value =>
                setFieldValue('targetAudiencePersona', value)
              }
              onDescriptionChange={value => setFieldValue('description', value)}
              onInsertLinkChange={value => {
                setFieldValue('insertLink', value);
                if (!value) {
                  setFieldValue('link', '');
                  setFieldValue('shortLinkDomain', null);
                }
                clearError();
              }}
              onLinkChange={value =>
                handleLinkChange(value, nextValue =>
                  setFieldValue('link', nextValue)
                )
              }
              onShortLinkDomainChange={value =>
                setFieldValue('shortLinkDomain', value)
              }
            />

            {isAgency && (
              <BundleTestCustomerSection
                copy={copy}
                values={values}
                onCustomerNameChange={value =>
                  setFieldValue('customerName', value)
                }
                onJobCategoryChange={value => {
                  setFieldValue('jobCategory', value);
                  setFieldValue('job', '');
                }}
                onJobChange={value => setFieldValue('job', value)}
              />
            )}

            <BundleFormActions
              copy={copy}
              mode='create'
              submitting={submitting}
              onCancel={handleBack}
              onPrimaryAction={handleSave}
              onSecondaryAction={handleSaveAndCreateCampaign}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default CreateBundlePage;
