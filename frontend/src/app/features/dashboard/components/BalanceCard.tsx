'use client';

import { useState } from 'react';
import { Eye, EyeSlash } from '@phosphor-icons/react';

interface BalanceCardProps {
  balance: number;
  transactionsUsed: number;
  transactionLimit: number;
  pixLimit: number;
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function BalanceCard({ balance, transactionsUsed, transactionLimit, pixLimit }: BalanceCardProps) {
  const [visible, setVisible] = useState(true);
  const usedPercent = transactionLimit > 0 ? Math.min((transactionsUsed / transactionLimit) * 100, 100) : 0;

  return (
    <div>
      <p className="text-sm text-text-secondary mb-2">Saldo disponível</p>

      {/* Balance row */}
      <div className="flex items-center gap-3 mb-6">
        <span className="text-4xl font-bold text-text">
          {visible ? formatBRL(balance) : 'R$ ••••••'}
        </span>
        <button
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Ocultar saldo' : 'Mostrar saldo'}
          className="text-text-secondary hover:text-text transition-colors p-2"
        >
          {visible ? (
            <EyeSlash size={24} weight="regular" />
          ) : (
            <Eye size={24} weight="regular" />
          )}
        </button>
      </div>

      {/* Limite de transações diárias */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-text">Transações diárias</span>
          <span className="text-sm text-text-secondary">
            {transactionsUsed} / {transactionLimit > 0 ? transactionLimit : '∞'}
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-gray-200 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-700 transition-all duration-500 ease-out"
            style={{ width: `${usedPercent}%` }}
          />
        </div>
      </div>

      {/* Limite por Pix */}
      <div className="pt-4 border-t border-border">
        <div className="flex justify-between items-center">
          <span className="text-sm text-text-secondary">Limite por Pix</span>
          <span className="text-sm font-semibold text-text">
            {pixLimit > 0 ? formatBRL(pixLimit) : 'Sem limite'}
          </span>
        </div>
      </div>
    </div>
  );
}
