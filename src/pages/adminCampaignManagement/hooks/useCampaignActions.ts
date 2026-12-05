import { useCallback, useRef, useState } from 'react';
import { AdminGetCampaignResponse } from '../../../types/admin';
import { adminCampaignManagementApi } from '../api';
import { CampaignActionType } from '../constants';
import { AdminCampaignManagementCopy } from '../translations';
import { requiresComment } from '../utils';
import { getErrorMessage } from '../../../utils/errorHandler';

interface UseCampaignActionsOptions {
  copy: AdminCampaignManagementCopy;
  language: 'en' | 'fa';
  showError: (message: string) => void;
  onActionSuccess: (
    campaign: AdminGetCampaignResponse,
    action: CampaignActionType,
    comment: string
  ) => void;
}

export const useCampaignActions = ({
  copy,
  language,
  showError,
  onActionSuccess,
}: UseCampaignActionsOptions) => {
  const [actionCampaign, setActionCampaign] =
    useState<AdminGetCampaignResponse | null>(null);
  const [actionType, setActionType] = useState<CampaignActionType | null>(null);
  const [actionComment, setActionComment] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSubmitting, setActionSubmitting] = useState(false);
  const actionSubmittingRef = useRef(false);

  const approveCampaign = useCallback(
    async (campaign: AdminGetCampaignResponse) => {
      if (actionSubmittingRef.current) return;

      const campaignId =
        typeof campaign.id === 'number' && campaign.id > 0 ? campaign.id : null;

      if (!campaignId) {
        setActionError(copy.errors.missingNumericId);
        showError(copy.errors.missingNumericId);
        return;
      }

      const comment = 'تایید شد';
      actionSubmittingRef.current = true;
      setActionSubmitting(true);
      setActionError(null);

      try {
        const response = await adminCampaignManagementApi.approveCampaign(
          campaignId,
          comment
        );

        if (!response.success) {
          const message = getErrorMessage(
            response.error?.code,
            language,
            copy.errors.approveFailed
          );
          setActionError(message);
          showError(message);
          return;
        }

        onActionSuccess(campaign, 'approve', comment);
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : copy.errors.approveFailed;
        setActionError(message);
        showError(message);
      } finally {
        actionSubmittingRef.current = false;
        setActionSubmitting(false);
      }
    },
    [copy.errors, language, onActionSuccess, showError]
  );

  const openActionModal = useCallback(
    (campaign: AdminGetCampaignResponse, nextAction: CampaignActionType) => {
      setActionCampaign(campaign);
      setActionType(nextAction);
      setActionComment('');
      setActionError(null);
    },
    []
  );

  const closeActionModal = useCallback(() => {
    setActionCampaign(null);
    setActionType(null);
    setActionComment('');
    setActionError(null);
    setActionSubmitting(false);
  }, []);

  const submitAction = useCallback(async () => {
    if (!actionCampaign || !actionType || actionSubmittingRef.current) return;

    const campaignId =
      typeof actionCampaign.id === 'number' && actionCampaign.id > 0
        ? actionCampaign.id
        : null;

    if (!campaignId) {
      setActionError(copy.errors.missingNumericId);
      showError(copy.errors.missingNumericId);
      return;
    }

    const trimmedComment =
      actionType === 'approve' ? 'تایید شد' : actionComment.trim();
    if (requiresComment(actionType) && !trimmedComment) {
      setActionError(copy.errors.commentRequired);
      showError(copy.errors.commentRequired);
      return;
    }

    actionSubmittingRef.current = true;
    setActionSubmitting(true);
    setActionError(null);

    try {
      const response =
        actionType === 'approve'
          ? await adminCampaignManagementApi.approveCampaign(
              campaignId,
              trimmedComment || undefined
            )
          : actionType === 'reject'
            ? await adminCampaignManagementApi.rejectCampaign(
                campaignId,
                trimmedComment
              )
            : await adminCampaignManagementApi.cancelCampaign({
                campaign_id: campaignId,
                comment: trimmedComment,
              });

      if (!response.success) {
        const fallback =
          actionType === 'approve'
            ? copy.errors.approveFailed
            : actionType === 'reject'
              ? copy.errors.rejectFailed
              : copy.errors.cancelFailed;

        const message = getErrorMessage(
          response.error?.code,
          language,
          fallback
        );
        setActionError(message);
        showError(message);
        return;
      }

      onActionSuccess(actionCampaign, actionType, trimmedComment);
      closeActionModal();
    } catch (err) {
      const fallback =
        actionType === 'approve'
          ? copy.errors.approveFailed
          : actionType === 'reject'
            ? copy.errors.rejectFailed
            : copy.errors.cancelFailed;

      const message =
        err instanceof Error && err.message ? err.message : fallback;

      setActionError(message);
      showError(message);
    } finally {
      actionSubmittingRef.current = false;
      setActionSubmitting(false);
    }
  }, [
    actionCampaign,
    actionComment,
    actionType,
    closeActionModal,
    copy.errors,
    language,
    onActionSuccess,
    showError,
  ]);

  return {
    actionCampaign,
    actionType,
    actionComment,
    actionError,
    actionSubmitting,
    setActionComment,
    approveCampaign,
    openActionModal,
    closeActionModal,
    submitAction,
  };
};
