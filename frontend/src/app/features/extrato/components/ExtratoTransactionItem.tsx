'use client';

import { ArrowLineDown, ArrowLineUp } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import type { PixExtractItemResponse } from '../types/extrato.types';

interface ExtratoTransactionItemProps {
  transaction: PixExtractItemResponse;
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDateTime(isoString: string): { date: string; time: string } {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return { date: 'Data indisponível', time: '' };
  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const dateLabel = isToday
    ? 'Hoje'
    : date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

  const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return { date: dateLabel, time };
}

export function ExtratoTransactionItem({ transaction }: ExtratoTransactionItemProps) {
  const isCredit = transaction.tipo === 'ENTRADA';
  const { date, time } = formatDateTime(transaction.dataHora);
  const description = transaction.descricao?.trim() || (isCredit ? 'Pix recebido' : 'Pix enviado');

  return (
    <Link to={`/extrato/${transaction.idTransacao}`} className="flex items-center gap-3 rounded-xl bg-bg-input px-4 py-3 hover:bg-bg-input-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-element">
      {/* Ícone */}
      <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full
        ${isCredit ? 'text-brand-element' : 'text-text-negative'}`}>
        {isCredit
          ? <ArrowLineDown size={20} weight="bold" />
          : <ArrowLineUp size={20} weight="bold" />}
      </div>

      {/* Descrição */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text truncate">
          {transaction.nomeContraparte?.trim() || description}
        </p>
        <p className="text-xs text-text-secondary truncate">
          {transaction.nomeContraparte?.trim() ? description : 'Nome da contraparte indisponível'}
        </p>
        {transaction.transacaoEstornada && <p className="text-xs text-text-warning">Estornado</p>}
        {transaction.estorno && <p className="text-xs text-text-secondary">Estorno Pix</p>}
        {transaction.location && (
          <p className="mt-1 text-[10px] text-text-secondary">
            Localização: {transaction.location.latitude.toFixed(5)}, {transaction.location.longitude.toFixed(5)}
            {transaction.location.accuracyMeters != null && ` (±${Math.round(transaction.location.accuracyMeters)} m)`}
          </p>
        )}
      </div>

      {/* Valor + data */}
      <div className="text-right flex-shrink-0">
        <p className={`text-sm font-semibold ${isCredit ? 'text-brand-element' : 'text-text-negative'}`}>
          {isCredit ? '+ ' : '- '}
          {formatBRL(transaction.valor)}
        </p>
        <p className="text-xs text-text-secondary">
          {[date, time].filter(Boolean).join(', ')}
        </p>
      </div>
    </Link>
  );
}
