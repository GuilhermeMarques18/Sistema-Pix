'use client';

import { useDashboard } from '../hooks/useDashboard';
import { Button } from '@/app/shared/components/ui/button';
import { DashboardHeader } from '../components/DashboardHeader';
import { BalanceCard } from '../components/BalanceCard';
import { StatsCard } from '../components/StatsCard';
import { TransactionsTable } from '../components/TransactionsTable';
import { PixKeysCard } from '../components/PixKeysCard';
import { ScheduledPixList } from '../components/ScheduledPixList';
import { ArrowUpRight, CurrencyCircleDollar, Clock } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pixKeysService } from '@/app/features/keys/services/pixKeys.service';
import type { PixKey } from '@/app/features/keys/types';

export function DashboardPage() {
  const { account, transactions, transactionsUsed, isLoading, error, reload } = useDashboard();
  const [pixKeys, setPixKeys] = useState<PixKey[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadKeys() {
      try {
        const keys = await pixKeysService.listMine();
        setPixKeys(keys);
      } catch (err) {
        console.error('Erro ao carregar chaves:', err);
      }
    }
    void loadKeys();
  }, []);

  if (isLoading) {
    return <p className="px-4 pt-6 text-sm text-text-secondary">Carregando sua conta...</p>;
  }

  if (!account) {
    return (
      <div className="px-4 pt-6">
        <p role="alert" className="text-sm text-text-negative">{error || 'Conta não encontrada.'}</p>
        <Button className="mt-3" onClick={() => void reload()}>Tentar novamente</Button>
      </div>
    );
  }

  // Calcular estatísticas
  const totalReceived = transactions
    .filter(t => t.type === 'credit')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const lastTransaction = transactions[0];

  // Mapear transações para o formato da tabela
  const tableTransactions = transactions.map(t => ({
    id: t.id,
    date: t.time, // Usar o timestamp completo
    description: t.name,
    value: t.amount,
    type: t.type === 'credit' ? ('ENTRADA' as const) : ('SAIDA' as const),
    status: 'CONCLUIDA' as const,
  }));

  return (
    <div className="min-h-screen bg-bg">
      {/* Container principal com padding */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Header Banner */}
        <DashboardHeader />

        {/* Card de Saldo com Barras de Progresso */}
        <div className="mb-6">
          <div className="bg-white rounded-2xl p-6 border border-border shadow-sm">
            <BalanceCard
              balance={account.balance}
              transactionsUsed={transactionsUsed}
              transactionLimit={account.transactionLimit}
              pixLimit={account.pixLimit}
            />
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-sm text-red-600">{error}</p>
            <button className="text-sm text-red-700 underline mt-1" onClick={() => void reload()}>
              Tentar novamente
            </button>
          </div>
        )}

        {account.status === 'BLOQUEADA' && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
            <p className="text-sm text-yellow-800">Sua conta está bloqueada para enviar Pix.</p>
          </div>
        )}

        {/* Grid Principal: Stats + Chaves Pix */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Stats Cards - 2/3 da largura */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatsCard
              icon={<ArrowUpRight size={24} weight="bold" className="text-purple-700" />}
              label="Transações realizadas"
              value={transactions.length.toString()}
              trend="12%"
              iconBg="bg-purple-100"
            />
            <StatsCard
              icon={<CurrencyCircleDollar size={24} weight="bold" className="text-green-600" />}
              label="Valor movimentado"
              value={`R$ ${totalReceived.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
              trend="18%"
              iconBg="bg-green-100"
            />
            
            {/* Card de Ação: Fazer Pix */}
            <div className="bg-gradient-to-br from-purple-700 to-purple-900 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer group"
                 onClick={() => navigate('/extrato')}>
              <div className="flex flex-col items-center justify-center h-full text-center gap-3">
                <div className="bg-white/20 rounded-full p-3 group-hover:bg-white/30 transition-colors">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 5V19M5 12H19" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div>
                  <p className="text-lg font-bold text-white">Fazer Pix</p>
                  <p className="text-xs text-white/80 mt-1">Enviar agora</p>
                </div>
              </div>
            </div>
          </div>

          {/* Chaves Pix Card - 1/3 da largura */}
          <div className="lg:col-span-1">
            <PixKeysCard keys={pixKeys} />
          </div>
        </div>

        {/* Pix Agendados */}
        <ScheduledPixList />

        {/* Transações */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-text">Suas transações</h2>
            <button className="text-sm text-purple-700 hover:text-purple-800 font-medium">
              Ver todas
            </button>
          </div>
          <TransactionsTable transactions={tableTransactions} />
        </div>

        {/* Banner de Segurança */}
        <div className="mt-6 bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-6 border border-purple-200">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-purple-700 rounded-full flex items-center justify-center">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 2L4 6V12C4 16.5 7.5 20.5 12 22C16.5 20.5 20 16.5 20 12V6L12 2Z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-text mb-1">Pix seguro e confiável</h3>
              <p className="text-sm text-text-secondary">
                Suas informações estão protegidas com a mais alta tecnologia.
              </p>
            </div>
            <button className="text-purple-700 hover:text-purple-800 font-medium text-sm">
              Saiba mais →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
