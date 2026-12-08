import { useCallback, useEffect, useRef, useState } from 'react';
import apiService from '../../../services/api';
import { TransactionInvoice } from '../../../types/payments';

export type PreviewState =
  | { status: 'closed' }
  | { status: 'loading'; transactionUuid: string }
  | {
      status: 'ready';
      transactionUuid: string;
      invoice: TransactionInvoice;
    }
  | {
      status: 'error';
      transactionUuid: string;
      kind: 'forbidden' | 'unavailable' | 'load-failed';
    };

interface ActiveInvoiceRequest {
  transactionUuid: string;
  generation: number;
  controller: AbortController;
}

const classifyInvoiceError = (
  errorCode?: string
): 'unauthorized' | 'forbidden' | 'unavailable' | 'load-failed' => {
  const code = (errorCode || '').trim().toUpperCase();
  if (
    code.includes('UNAUTHORIZED') ||
    code.includes('TOKEN_EXPIRED') ||
    code === 'INVALID_TOKEN' ||
    code === 'AUTHENTICATION_REQUIRED'
  ) {
    return 'unauthorized';
  }
  if (code.includes('FORBIDDEN') || code.includes('DENIED')) {
    return 'forbidden';
  }
  if (
    code === 'NOT_FOUND' ||
    code === 'TRANSACTION_NOT_FOUND' ||
    code.includes('INVOICE_NOT_FOUND')
  ) {
    return 'unavailable';
  }
  return 'load-failed';
};

export const useTransactionInvoicePreview = (
  accessToken: string | null | undefined,
  onRefreshHistory: () => void | Promise<void>
) => {
  const [state, setState] = useState<PreviewState>({ status: 'closed' });
  const generationRef = useRef(0);
  const activeRequestRef = useRef<ActiveInvoiceRequest | null>(null);
  const pendingUuidRef = useRef<string | null>(null);
  const previousTokenRef = useRef(accessToken);
  const refreshHistoryRef = useRef(onRefreshHistory);
  refreshHistoryRef.current = onRefreshHistory;

  const close = useCallback(() => {
    generationRef.current += 1;
    activeRequestRef.current?.controller.abort();
    activeRequestRef.current = null;
    pendingUuidRef.current = null;
    setState({ status: 'closed' });
  }, []);

  const loadInvoice = useCallback(
    async (transactionUuid: string) => {
      if (!accessToken) return;
      if (pendingUuidRef.current === transactionUuid) return;

      activeRequestRef.current?.controller.abort();
      const generation = generationRef.current + 1;
      generationRef.current = generation;
      const controller = new AbortController();
      activeRequestRef.current = {
        transactionUuid,
        generation,
        controller,
      };
      pendingUuidRef.current = transactionUuid;
      setState({ status: 'loading', transactionUuid });
      apiService.setAccessToken(accessToken);

      try {
        const response = await apiService.getTransactionInvoice(
          transactionUuid,
          { signal: controller.signal }
        );
        if (generationRef.current !== generation) return;

        activeRequestRef.current = null;
        pendingUuidRef.current = null;

        if (response.success && response.data) {
          setState({
            status: 'ready',
            transactionUuid,
            invoice: response.data,
          });
          return;
        }

        const kind = classifyInvoiceError(response.error?.code);
        if (kind === 'unauthorized') {
          setState({ status: 'closed' });
          return;
        }

        setState({ status: 'error', transactionUuid, kind });
        if (kind === 'unavailable') {
          try {
            void Promise.resolve(refreshHistoryRef.current()).catch(() => {});
          } catch {
            // History refresh is best-effort; the invoice error remains visible.
          }
        }
      } catch {
        if (generationRef.current !== generation) return;
        activeRequestRef.current = null;
        pendingUuidRef.current = null;
        setState({ status: 'error', transactionUuid, kind: 'load-failed' });
      }
    },
    [accessToken]
  );

  const open = useCallback(
    (transactionUuid: string) => {
      if (!accessToken || !transactionUuid) return;
      void loadInvoice(transactionUuid);
    },
    [accessToken, loadInvoice]
  );

  const retry = useCallback(() => {
    if (state.status !== 'error' || state.kind !== 'load-failed') return;
    void loadInvoice(state.transactionUuid);
  }, [loadInvoice, state]);

  useEffect(() => {
    if (previousTokenRef.current === accessToken) return;
    previousTokenRef.current = accessToken;
    close();
  }, [accessToken, close]);

  useEffect(
    () => () => {
      generationRef.current += 1;
      activeRequestRef.current?.controller.abort();
      activeRequestRef.current = null;
      pendingUuidRef.current = null;
    },
    []
  );

  return { state, open, close, retry };
};
