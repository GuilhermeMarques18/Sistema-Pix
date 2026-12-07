import { useState, useEffect, useCallback } from 'react';
import { disputeService, type Dispute, type DisputeStatus } from '../services/dispute.service';
import { getApiErrorMessage } from '@/app/shared/lib/apiError';

export function useDisputes() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchDisputes = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await disputeService.listMine();
      const sorted = [...data].sort(
        (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
      );
      setDisputes(sorted);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Não foi possível carregar as disputas.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void fetchDisputes(); }, [fetchDisputes]);

  async function runAction(id: string, action: () => Promise<Dispute>) {
    setActionLoadingId(id);
    setActionError(null);
    try {
      const updated = await action();
      setDisputes((prev) => prev.map((d) => d.idDisputa === id ? updated : d));
      return true;
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Não foi possível realizar a ação.'));
      return false;
    } finally {
      setActionLoadingId(null);
    }
  }

  return {
    disputes,
    isLoading,
    error,
    actionLoadingId,
    actionError,
    cancel: (id: string) => runAction(id, () => disputeService.cancel(id)),
    accept: (id: string) => runAction(id, () => disputeService.accept(id)),
    contest: (id: string, justificativa: string) => runAction(id, () => disputeService.contest(id, justificativa)),
    refetch: fetchDisputes,
  };
}

export function useAdminDisputes() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<DisputeStatus | undefined>(undefined);

  const fetchDisputes = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await disputeService.listAll();
      const sorted = [...data].sort(
        (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
      );
      setDisputes(sorted);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Não foi possível carregar as disputas.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void fetchDisputes(); }, [fetchDisputes]);

  async function judge(id: string, aprovado: boolean, justificativa?: string) {
    setActionLoadingId(id);
    setActionError(null);
    try {
      const updated = await disputeService.judge(id, aprovado, justificativa);
      setDisputes((prev) => prev.map((d) => d.idDisputa === id ? updated : d));
      return true;
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Não foi possível julgar a disputa.'));
      return false;
    } finally {
      setActionLoadingId(null);
    }
  }

  return {
    disputes: statusFilter ? disputes.filter((dispute) => dispute.status === statusFilter) : disputes,
    pendingCount: disputes.filter((dispute) => dispute.status === 'ABERTA' || dispute.status === 'CONTESTADA').length,
    isLoading,
    error,
    actionLoadingId,
    actionError,
    statusFilter,
    setStatusFilter,
    judge,
    refetch: fetchDisputes,
  };
}
