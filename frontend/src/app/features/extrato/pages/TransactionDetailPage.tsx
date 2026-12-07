'use client';

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ArrowDownLeft, Check, X, Clock } from '@phosphor-icons/react';
import { extratoService } from '../services/extrato.service';
import type { PixExtractItemResponse } from '../types/extrato.types';
import { getApiErrorMessage } from '@/app/shared/lib/apiError';

export function TransactionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState<PixExtractItemResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadTransaction() {
      if (!id) return;
      
      try {
        setIsLoading(true);
        // Por enquanto vamos buscar todas e filtrar
        // Idealmente o backend teria um endpoint GET /api/pix/transactions/:id
        const transactions = await extratoService.getMyTransactions('30');
        const found = transactions.find(t => t.idTransacao === id);
        
        if (found) {
          setTransaction(found);
        } else {
          setError('Transação não encontrada');
        }
      } catch (err) {
        setError(getApiErrorMessage(err, 'Erro ao carregar detalhes da transação'));
      } finally {
        setIsLoading(false);
      }
    }

    void loadTransaction();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <p className="text-text-secondary">Carregando...</p>
      </div>
    );
  }

  if (error || !transaction) {
    return (
      <div className="min-h-screen bg-bg p-6">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-text-secondary hover:text-text mb-6"
          >
            <ArrowLeft size={20} />
            <span>Voltar</span>
          </button>
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <X size={48} className="text-red-600 mx-auto mb-3" />
            <p className="text-red-800">{error || 'Transação não encontrada'}</p>
          </div>
        </div>
      </div>
    );
  }

  const isCredit = transaction.tipo === 'ENTRADA';
  // Transações no extrato são sempre concluídas
  const status = 'CONCLUIDA';
  const statusColor = 'text-green-600 bg-green-50 border-green-200';
  const statusIcon = <Check size={20} weight="bold" />;

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto p-6">
        {/* Header */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-text-secondary hover:text-text mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Voltar</span>
        </button>

        {/* Card Principal */}
        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          {/* Header do Card - Valor e Tipo */}
          <div className={`p-8 text-center ${isCredit ? 'bg-gradient-to-br from-green-500 to-green-600' : 'bg-gradient-to-br from-purple-700 to-purple-900'}`}>
            <div className="flex justify-center mb-4">
              <div className="bg-white/20 rounded-full p-4">
                {isCredit ? (
                  <ArrowDownLeft size={32} weight="bold" className="text-white" />
                ) : (
                  <ArrowUpRight size={32} weight="bold" className="text-white" />
                )}
              </div>
            </div>
            <p className="text-white/90 text-sm mb-2">
              {isCredit ? 'Você recebeu' : 'Você enviou'}
            </p>
            <p className="text-4xl font-bold text-white mb-2">
              {transaction.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </p>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${statusColor}`}>
              {statusIcon}
              <span className="font-medium text-sm">{status}</span>
            </div>
          </div>

          {/* Detalhes */}
          <div className="p-6 space-y-4">
            {/* Para/De */}
            <div className="flex justify-between items-start">
              <span className="text-sm text-text-secondary">{isCredit ? 'De' : 'Para'}</span>
              <div className="text-right">
                <p className="text-sm font-semibold text-text">Conta PIX</p>
                <p className="text-xs text-text-secondary mt-0.5">
                  {transaction.contaContraparteId.substring(0, 8)}...
                </p>
              </div>
            </div>

            <div className="border-t border-border"></div>

            {/* Data e Hora */}
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-secondary">Data e hora</span>
              <span className="text-sm font-medium text-text">
                {new Date(transaction.dataHora).toLocaleString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>

            {/* ID da Transação */}
            <div className="flex justify-between items-start">
              <span className="text-sm text-text-secondary">ID da transação</span>
              <div className="text-right max-w-[200px]">
                <p className="text-xs font-mono text-text break-all">{transaction.idTransacao}</p>
              </div>
            </div>

            {/* Descrição */}
            {transaction.descricao && (
              <>
                <div className="border-t border-border"></div>
                <div className="flex justify-between items-start">
                  <span className="text-sm text-text-secondary">Descrição</span>
                  <p className="text-sm text-text text-right max-w-[200px]">{transaction.descricao}</p>
                </div>
              </>
            )}

            {/* Tipo */}
            <div className="border-t border-border"></div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-text-secondary">Tipo de transação</span>
              <span className="text-sm font-medium text-text">
                {isCredit ? 'PIX recebido' : 'PIX enviado'}
              </span>
            </div>
          </div>

          {/* Rodapé - Ações */}
          <div className="p-6 bg-bg-input border-t border-border">
            <button
              onClick={() => navigate('/disputas')}
              className="w-full text-center text-sm text-purple-700 hover:text-purple-800 font-medium"
            >
              Precisa de ajuda com esta transação?
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
