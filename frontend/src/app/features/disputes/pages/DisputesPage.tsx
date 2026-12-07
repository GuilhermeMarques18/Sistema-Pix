'use client';

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '@/app/core/auth/SessionProvider';
import { ArrowsClockwise, WarningCircle, CheckCircle, XCircle, Clock, ChatsCircle } from '@phosphor-icons/react';
import { PageHeader } from '@/app/shared/components/ui/page-header';
import { Button } from '@/app/shared/components/ui/button';
import { useDisputes } from '../hooks/useDisputes';
import type { Dispute, DisputeStatus } from '../services/dispute.service';

function formatBRL(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

const STATUS_CONFIG: Record<DisputeStatus, { label: string; color: string; icon: React.ReactNode }> = {
  ABERTA:     { label: 'Aberta',     color: 'text-text-warning bg-text-warning/10',    icon: <Clock size={14} weight="fill" /> },
  CONTESTADA: { label: 'Contestada', color: 'text-brand-logo bg-brand-logo/10',         icon: <ChatsCircle size={14} weight="fill" /> },
  APROVADA:   { label: 'Aprovada',   color: 'text-brand-element bg-brand-element/10',   icon: <CheckCircle size={14} weight="fill" /> },
  RECUSADA:   { label: 'Recusada',   color: 'text-text-negative bg-text-negative/10',   icon: <XCircle size={14} weight="fill" /> },
  CANCELADA:  { label: 'Cancelada',  color: 'text-text-secondary bg-bg-input',          icon: <XCircle size={14} weight="fill" /> },
};

interface DisputeCardProps {
  dispute: Dispute;
  accountId: string;
  isActionLoading: boolean;
  onCancel: () => void;
  onAccept: () => void;
  onContest: (justificativa: string) => Promise<boolean>; // eslint-disable-line no-unused-vars
}

function DisputeCard({ dispute, accountId, isActionLoading, onCancel, onAccept, onContest }: DisputeCardProps) {
  const [showContest, setShowContest] = useState(false);
  const [justificativa, setJustificativa] = useState('');
  const status = STATUS_CONFIG[dispute.status];
  const isEmissor = dispute.contaSolicitanteId === accountId;
  const isRecebedor = dispute.contaDestinoId === accountId;
  const canResolve = dispute.status === 'ABERTA' || dispute.status === 'CONTESTADA';

  return (
    <div className="rounded-xl bg-bg-input p-4 flex flex-col gap-3">
      {/* Cabeçalho */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-text">{formatBRL(dispute.valor)}</p>
          <p className="text-xs text-text-secondary mt-0.5">
            {isEmissor ? 'Você abriu esta disputa' : 'Disputa aberta contra você'} · {formatDate(dispute.criadoEm)}
          </p>
        </div>
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${status.color}`}>
          {status.icon}{status.label}
        </span>
      </div>

      <Link to={`/extrato/${dispute.idTransacao}`} className="w-fit text-xs text-brand-element hover:underline">Ver transação</Link>

      {/* Motivo */}
      <div className="rounded-lg bg-bg px-3 py-2">
        <p className="text-xs text-text-secondary mb-0.5">Motivo</p>
        <p className="text-sm text-text">{dispute.motivoAbertura}</p>
      </div>

      {/* Justificativas */}
      {dispute.justificativaRecebedor && (
        <div className="rounded-lg bg-bg px-3 py-2">
          <p className="text-xs text-text-secondary mb-0.5">Contestação do recebedor</p>
          <p className="text-sm text-text">{dispute.justificativaRecebedor}</p>
        </div>
      )}
      {dispute.justificativaAdmin && (
        <div className="rounded-lg bg-bg px-3 py-2">
          <p className="text-xs text-text-secondary mb-0.5">Decisão do admin</p>
          <p className="text-sm text-text">{dispute.justificativaAdmin}</p>
        </div>
      )}

      {/* Ações */}
      {canResolve && isEmissor && (
        <Button
          size="sm"
          variant="outline"
          disabled={isActionLoading}
          onClick={onCancel}
          className="border-text-negative/40 text-text-negative hover:bg-text-negative/10"
        >
          {isActionLoading ? 'Cancelando...' : 'Cancelar disputa'}
        </Button>
      )}

      {canResolve && isRecebedor && !showContest && (
        <div className="flex gap-2">
          <Button size="sm" disabled={isActionLoading} onClick={onAccept} className="flex-1">
            {isActionLoading ? 'Aceitando...' : 'Aceitar estorno'}
          </Button>
          {dispute.status === 'ABERTA' && <Button size="sm" variant="outline" disabled={isActionLoading} onClick={() => setShowContest(true)} className="flex-1">
            Contestar
          </Button>}
        </div>
      )}

      {showContest && isRecebedor && dispute.status === 'ABERTA' && (
        <div className="flex flex-col gap-2">
          <textarea
            value={justificativa}
            onChange={(e) => setJustificativa(e.target.value)}
            placeholder="Explique por que você contesta esta disputa... (mín. 5 caracteres)"
            maxLength={1000}
            rows={3}
            className="w-full rounded-lg bg-bg border border-bg-input px-3 py-2 text-sm text-text
              placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-brand-element resize-none"
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              disabled={isActionLoading || justificativa.trim().length < 5}
              onClick={async () => {
                if (await onContest(justificativa.trim())) setShowContest(false);
              }}
              className="flex-1"
            >
              {isActionLoading ? 'Enviando...' : 'Enviar contestação'}
            </Button>
            <Button size="sm" variant="outline" disabled={isActionLoading} onClick={() => setShowContest(false)} className="flex-1">
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function DisputesPage() {
  const { disputes, isLoading, error, actionLoadingId, actionError, cancel, accept, contest, refetch } = useDisputes();
  const { account, reload } = useSession();

  return (
    <div className="pb-6">
      <PageHeader
        title="Minhas Disputas"
        subtitle="Contestações de transações Pix"
        action={
          <button onClick={refetch} className="flex items-center gap-1.5 rounded-lg border border-bg-input px-3 py-2 text-sm text-text-secondary hover:bg-bg-input transition-colors">
            <ArrowsClockwise size={16} />
          </button>
        }
      />

      <div className="mt-4 px-4 flex flex-col gap-3">
        {isLoading && (
          <p className="text-sm text-text-secondary text-center py-8">Carregando disputas...</p>
        )}

        {error && (
          <p className="text-sm text-text-negative text-center py-8">{error}</p>
        )}

        {actionError && (
          <div className="rounded-xl bg-text-negative/10 border border-text-negative/30 px-4 py-3">
            <p className="text-sm text-text-negative">{actionError}</p>
          </div>
        )}

        {!isLoading && !error && disputes.length === 0 && (
          <div className="flex flex-col items-center py-16 gap-3">
            <WarningCircle size={48} className="text-text-secondary" weight="thin" />
            <p className="text-text font-medium">Nenhuma disputa encontrada</p>
            <p className="text-sm text-text-secondary text-center">
              Disputas aparecem aqui quando você contesta uma transação Pix no extrato.
            </p>
          </div>
        )}

        {disputes.map((dispute) => (
          <DisputeCard
            key={dispute.idDisputa}
            dispute={dispute}
            accountId={account?.id ?? ''}
            isActionLoading={actionLoadingId === dispute.idDisputa}
            onCancel={async () => { if (await cancel(dispute.idDisputa)) await reload(); }}
            onAccept={async () => { if (await accept(dispute.idDisputa)) await reload(); }}
            onContest={(justificativa) => contest(dispute.idDisputa, justificativa)}
          />
        ))}
      </div>
    </div>
  );
}
