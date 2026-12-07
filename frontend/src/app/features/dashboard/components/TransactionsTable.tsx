'use client';

import { ArrowUpRight, ArrowDownLeft } from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';

interface Transaction {
  id: string;
  date: string;
  description: string;
  value: number;
  type: 'ENTRADA' | 'SAIDA';
  status: 'APROVADA' | 'CONCLUIDA' | 'PENDENTE' | 'REJEITADA';
}

interface TransactionsTableProps {
  transactions: Transaction[];
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }) + ' - ' + date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function getStatusStyle(status: string) {
  switch (status) {
    case 'APROVADA':
      return 'bg-green-100 text-green-700';
    case 'CONCLUIDA':
      return 'bg-purple-100 text-purple-700';
    case 'PENDENTE':
      return 'bg-yellow-100 text-yellow-700';
    case 'REJEITADA':
      return 'bg-red-100 text-red-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case 'APROVADA':
      return 'Aprovado';
    case 'CONCLUIDA':
      return 'Concluído';
    case 'PENDENTE':
      return 'Pendente';
    case 'REJEITADA':
      return 'Rejeitado';
    default:
      return status;
  }
}

export function TransactionsTable({ transactions }: TransactionsTableProps) {
  const navigate = useNavigate();
  
  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center border border-border">
        <p className="text-text-secondary">Nenhuma transação encontrada</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-border">
            <tr className="text-left">
              <th className="px-6 py-4 text-sm font-semibold text-text">Data</th>
              <th className="px-6 py-4 text-sm font-semibold text-text">Descrição</th>
              <th className="px-6 py-4 text-sm font-semibold text-text">Valor</th>
              <th className="px-6 py-4 text-sm font-semibold text-text">Status</th>
              <th className="px-6 py-4 text-sm font-semibold text-text"></th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr
                key={transaction.id}
                onClick={() => navigate(`/extrato/${transaction.id}`)}
                className="border-b border-border last:border-0 hover:bg-bg-input transition-colors cursor-pointer"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`rounded-full p-2 ${
                        transaction.type === 'ENTRADA'
                          ? 'bg-green-100 text-green-600'
                          : 'bg-purple-100 text-purple-600'
                      }`}
                    >
                      {transaction.type === 'ENTRADA' ? (
                        <ArrowDownLeft size={20} weight="bold" />
                      ) : (
                        <ArrowUpRight size={20} weight="bold" />
                      )}
                    </div>
                    <span className="text-sm text-text">{formatDate(transaction.date)}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-text">
                    {transaction.type === 'ENTRADA' ? 'Pagamento recebido' : 'Pagamento enviado'}
                  </p>
                  {transaction.description && (
                    <p className="text-xs text-text-secondary mt-0.5">{transaction.description}</p>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-semibold text-text">
                    {formatCurrency(transaction.value)}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                      transaction.status
                    )}`}
                  >
                    {getStatusLabel(transaction.status)}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-text-secondary hover:text-text">
                    <span className="text-lg">•••</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
