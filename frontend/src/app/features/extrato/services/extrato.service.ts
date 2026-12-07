import { api } from '@/app/core/http';
import type { PixExtractResponse, PixTransactionResponse } from '@/app/shared/types/api.types';
import type { AccountSummary, PeriodFilter } from '../types/extrato.types';

export const extratoService = {
  async getMyStatement(period?: PeriodFilter, from?: string, until?: string): Promise<PixExtractResponse> {
    const params: Record<string, string | number> = {};

    if (period === 'custom') {
      if (from) params.dataInicio = from;
      if (until) params.dataFim = until;
    } else if (period && period !== 'all') {
      params.ultimosDias = parseInt(period, 10);
    }

    const { data } = await api.get<PixExtractResponse>(
      '/api/pix/transactions/history',
      { params }
    );
    return data;
  },

  async getMyTransactions(period?: PeriodFilter, from?: string, until?: string) {
    return (await extratoService.getMyStatement(period, from, until)).transacoes;
  },

  async getTransaction(id: string): Promise<PixTransactionResponse> {
    const { data } = await api.get<PixTransactionResponse>(`/api/pix/transactions/${encodeURIComponent(id)}`);
    return data;
  },

  async getMyAccount(): Promise<AccountSummary> {
    const { data } = await api.get<AccountSummary>('/accounts/me');
    return data;
  },
};
