'use client';

import { ArrowDownLeft, ArrowUpRight } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import type { PixExtractItemResponse } from '@/app/shared/types/api.types';

function formatDate(dateTime: string) {
  const date = new Date(dateTime);
  if (!dateTime || Number.isNaN(date.getTime())) return 'Data indisponível';

  return date.toLocaleDateString('pt-BR') + ' - ' + date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function TransactionsTable({ transactions }: { transactions: PixExtractItemResponse[] }) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-white p-8 text-center">
        <p className="text-text-secondary">Nenhuma transação encontrada</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-white">
      <table className="w-full text-left text-sm text-text">
        <thead className="border-b border-border">
          <tr>
            <th scope="col" className="px-6 py-4">Data</th>
            <th scope="col" className="px-6 py-4">Descrição</th>
            <th scope="col" className="px-6 py-4">Valor</th>
            <th scope="col" className="px-6 py-4">Status</th>
            <th scope="col" className="px-6 py-4"><span className="sr-only">Detalhes</span></th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => {
            const incoming = transaction.tipo === 'ENTRADA';
            const direction = incoming ? 'Pix recebido' : 'Pix enviado';
            const status = transaction.transacaoEstornada ? 'Estornado' : transaction.estorno ? 'Estorno Pix' : 'Concluído';
            const detailUrl = `/extrato/${transaction.idTransacao}`;
            return (
              <tr key={transaction.idTransacao} className="border-b border-border last:border-0 hover:bg-bg-input">
                <td className="whitespace-nowrap px-6 py-4">
                  <span className="flex items-center gap-3">
                    {incoming ? <ArrowDownLeft size={20} className="text-text-success" /> : <ArrowUpRight size={20} className="text-brand-element" />}
                    {formatDate(transaction.dataHora)}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <Link to={detailUrl} className="font-medium hover:underline">
                    {transaction.nomeContraparte?.trim() || direction}
                  </Link>
                  <p className="mt-0.5 text-xs text-text-secondary">{transaction.descricao || direction}</p>
                </td>
                <td className="whitespace-nowrap px-6 py-4 font-semibold">
                  {transaction.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </td>
                <td className="px-6 py-4">
                  <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${transaction.transacaoEstornada ? 'bg-text-warning/10 text-text-warning' : 'bg-brand-element/10 text-brand-element'}`}>
                    {status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <Link to={detailUrl} className="text-brand-element hover:underline">Ver detalhes</Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
