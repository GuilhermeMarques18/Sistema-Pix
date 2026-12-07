'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getApiErrorMessage } from '@/app/shared/lib/apiError';
import { extratoService } from '../services/extrato.service';
import type { AccountSummary, PeriodFilter, PixExtractItemResponse, TransactionDirection } from '../types/extrato.types';

const defaultDates = { from: '', until: '' };

export function useExtrato() {
  const [transactions, setTransactions] = useState<PixExtractItemResponse[]>([]);
  const [account, setAccount] = useState<AccountSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<PeriodFilter>('30');
  const [dates, setDates] = useState(defaultDates);
  const [direction, setDirection] = useState<TransactionDirection>('all');
  const version = useRef(0);
  const { from, until } = dates;

  const reload = useCallback(async () => {
    const request = ++version.current;
    if (period === 'custom' && from && until && from > until) {
      setError('A data inicial deve ser anterior ou igual à data final.');
      setIsLoading(false);
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      const [items, accountData] = await Promise.all([
        extratoService.getMyTransactions(period, from, until),
        extratoService.getMyAccount(),
      ]);
      if (request !== version.current) return;
      setTransactions(items);
      setAccount(accountData);
    } catch (err) {
      if (request === version.current) setError(getApiErrorMessage(err, 'Não foi possível carregar o extrato.'));
    } finally {
      if (request === version.current) setIsLoading(false);
    }
  }, [period, from, until]);

  useEffect(() => {
    void reload();
    return () => { version.current += 1; };
  }, [reload]);

  function selectPeriod(next: PeriodFilter) {
    setPeriod(next);
    setDates(defaultDates);
  }

  function selectDate(field: keyof typeof defaultDates, date: string) {
    setPeriod('custom');
    setDates((current) => ({ ...current, [field]: date }));
  }

  return {
    filteredTransactions: direction === 'all' ? transactions : transactions.filter((transaction) => transaction.tipo === direction),
    account, isLoading, error, period, from, until, direction,
    setPeriod: selectPeriod, setDirection, selectDate, reload,
  };
}
