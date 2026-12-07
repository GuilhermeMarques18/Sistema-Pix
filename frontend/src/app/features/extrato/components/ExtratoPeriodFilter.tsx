'use client';

import type { Dispatch } from 'react';
import { Button } from '@/app/shared/components/ui/button';
import { Input } from '@/app/shared/components/ui/input';
import type { PeriodFilter, PeriodOption, TransactionDirection } from '../types/extrato.types';

const presets: PeriodOption[] = [
  { label: '1 semana', value: '7' },
  { label: '1 mês', value: '30' },
  { label: '3 meses', value: '90' },
  { label: 'Todas', value: 'all' },
];

interface ExtratoPeriodFilterProps {
  period: PeriodFilter;
  from: string;
  until: string;
  direction: TransactionDirection;
  onChange: Dispatch<PeriodFilter>;
  onFromChange: Dispatch<string>;
  onUntilChange: Dispatch<string>;
  onDirectionChange: Dispatch<TransactionDirection>;
}

export function ExtratoPeriodFilter({ period, from, until, direction, onChange, onFromChange, onUntilChange, onDirectionChange }: ExtratoPeriodFilterProps) {
  return (
    <fieldset className="mx-4 mb-4 flex flex-col gap-3 rounded-xl border border-bg-input p-4">
      <legend className="px-1 text-sm font-medium text-text">Filtros do extrato</legend>
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <Button key={preset.value} type="button" size="sm" aria-pressed={preset.value === period}
            variant={preset.value === period ? 'default' : 'outline'} onClick={() => onChange(preset.value)}>
            {preset.label}
          </Button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label htmlFor="extrato-direcao" className="flex flex-col gap-1 text-xs text-text-secondary">
          Tipo de transação
          <select id="extrato-direcao" value={direction}
            onChange={(event) => onDirectionChange(event.target.value as TransactionDirection)}
            className="h-10 rounded-md border border-bg-input bg-bg-input px-3 text-sm text-text">
            <option value="all">Todos os tipos</option>
            <option value="SAIDA">Pix enviados</option>
            <option value="ENTRADA">Pix recebidos</option>
          </select>
        </label>
        <label htmlFor="extrato-de" className="flex min-w-0 flex-col gap-1 text-xs text-text-secondary">
          De
          <Input id="extrato-de" type="date" value={from} onChange={(event) => onFromChange(event.target.value)} />
        </label>
        <label htmlFor="extrato-ate" className="flex min-w-0 flex-col gap-1 text-xs text-text-secondary">
          Até
          <Input id="extrato-ate" type="date" value={until} onChange={(event) => onUntilChange(event.target.value)} />
        </label>
      </div>
    </fieldset>
  );
}
