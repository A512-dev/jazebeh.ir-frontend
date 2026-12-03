import type { CampaignData } from '../types/campaign';

type RecoveryKind = 'clone' | 'resume' | 'bundle';
const PREFIX = 'campaign_draft_recovery:';

const keyFor = (userUuid: string, kind: RecoveryKind, source: string) =>
  `${PREFIX}${encodeURIComponent(userUuid)}:${kind}:${encodeURIComponent(source)}`;

export const saveDraftRecovery = (
  userUuid: string | undefined,
  kind: RecoveryKind,
  source: string,
  draft: CampaignData
): boolean => {
  if (!userUuid) return false;
  try {
    sessionStorage.setItem(
      keyFor(userUuid, kind, source),
      JSON.stringify(draft)
    );
    return true;
  } catch {
    return false;
  }
};

export const loadDraftRecoveries = (
  userUuid: string | undefined,
  kind: RecoveryKind
): Record<string, CampaignData> => {
  if (!userUuid) return {};
  const prefix = `${PREFIX}${encodeURIComponent(userUuid)}:${kind}:`;
  const result: Record<string, CampaignData> = {};
  try {
    for (let index = 0; index < sessionStorage.length; index += 1) {
      const key = sessionStorage.key(index);
      if (!key?.startsWith(prefix)) continue;
      try {
        const draft = JSON.parse(sessionStorage.getItem(key) || 'null');
        if (
          draft &&
          typeof draft === 'object' &&
          draft.segment &&
          draft.content &&
          draft.budget &&
          draft.payment
        ) {
          result[decodeURIComponent(key.slice(prefix.length))] = draft;
        }
      } catch {
        // Ignore malformed entries without affecting other recoveries.
      }
    }
  } catch {
    return result;
  }
  return result;
};

export const clearDraftRecovery = (
  userUuid: string | undefined,
  kind: RecoveryKind,
  source: string
): void => {
  if (!userUuid) return;
  try {
    sessionStorage.removeItem(keyFor(userUuid, kind, source));
  } catch {
    /* Storage is unavailable. */
  }
};

export const clearAllDraftRecoveries = (): void => {
  try {
    const keys: string[] = [];
    for (let index = 0; index < sessionStorage.length; index += 1) {
      const key = sessionStorage.key(index);
      if (key?.startsWith(PREFIX)) keys.push(key);
    }
    keys.forEach(key => sessionStorage.removeItem(key));
  } catch {
    /* Storage is unavailable. */
  }
};
