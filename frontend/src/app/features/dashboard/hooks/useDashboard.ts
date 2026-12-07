import { useCallback, useEffect, useState } from 'react';
import { extratoService } from '@/app/features/extrato/services/extrato.service';
import type { AccountSummary, PixExtractResponse } from '@/app/shared/types/api.types';
import { getApiErrorMessage } from '@/app/shared/lib/apiError';

export function useDashboard() {
  const [account, setAccount] = useState<AccountSummary | null>(null);
  const [statement, setStatement] = useState<PixExtractResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      const [accountData, history] = await Promise.all([
        extratoService.getMyAccount(),
        extratoService.getMyStatement('7'),
      ]);
      setAccount(accountData);
      setStatement(history);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Não foi possível carregar sua conta.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const history = statement?.transacoes ?? [];
  const today = statement?.periodoFim.slice(0, 10);
  const previousDate = today ? new Date(`${today}T00:00:00Z`) : null;
  let yesterday: string | undefined;
  if (previousDate && Number.isFinite(previousDate.getTime())) {
    previousDate.setUTCDate(previousDate.getUTCDate() - 1);
    yesterday = previousDate.toISOString().slice(0, 10);
  }
  const todayTransactions = history.filter((transaction) => transaction.dataHora.slice(0, 10) === today);
  const yesterdayTransactions = history.filter((transaction) => transaction.dataHora.slice(0, 10) === yesterday);
  const transactionsUsed = todayTransactions.filter((transaction) => transaction.tipo === 'SAIDA').length;
  const movedToday = todayTransactions.reduce((sum, transaction) => sum + Math.round(transaction.valor * 100), 0);
  const movedYesterday = yesterdayTransactions.reduce((sum, transaction) => sum + Math.round(transaction.valor * 100), 0);
  const transactions = [...history]
    .sort((a, b) => b.dataHora.localeCompare(a.dataHora))
    .slice(0, 5);

  const metrics = statement && {
    count: todayTransactions.length,
    moved: movedToday / 100,
    countTrend: yesterdayTransactions.length ? todayTransactions.length / yesterdayTransactions.length - 1 : null,
    movedTrend: movedYesterday ? movedToday / movedYesterday - 1 : null,
  };

  return { account, transactions, transactionsUsed, metrics, isLoading, error, reload };
}
