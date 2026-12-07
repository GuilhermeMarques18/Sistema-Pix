export type { AccountSummary, PixTransactionResponse, PixExtractItemResponse } from '@/app/shared/types/api.types';

export type PeriodFilter = '7' | '30' | '90' | 'all' | 'custom';
export type TransactionDirection = 'all' | 'ENTRADA' | 'SAIDA';

export interface PeriodOption {
  label: string;
  value: PeriodFilter;
}
