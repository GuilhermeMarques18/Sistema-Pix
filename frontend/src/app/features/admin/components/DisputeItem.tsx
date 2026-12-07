'use client';

import { useState } from 'react';

interface DisputeItemProps {
  dispute: {
    idDisputa: string;
    valor: number;
    criadoEm: string;
    status: string;
    motivoAbertura: string;
    justificativaRecebedor?: string | null;
  };
  isLoading: boolean;
  onJudge: (id: string, approved: boolean, justification: string) => Promise<boolean>; // eslint-disable-line no-unused-vars
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function DisputeItem({ dispute, isLoading, onJudge }: DisputeItemProps) {
  const [showJudge, setShowJudge] = useState(false);
  const [justificativa, setJustificativa] = useState('');
  
  const needsJudgment = dispute.status === 'ABERTA' || dispute.status === 'CONTESTADA';

  return (
    <div key={dispute.idDisputa} className="rounded-xl bg-bg-input p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-text">
            {dispute.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </p>
          <p className="text-xs text-text-secondary mt-0.5">
            Aberta em {formatDate(dispute.criadoEm)}
          </p>
        </div>
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium
          ${dispute.status === 'ABERTA' ? 'bg-text-warning/10 text-text-warning'
            : dispute.status === 'CONTESTADA' ? 'bg-brand-logo/10 text-brand-logo'
            : dispute.status === 'APROVADA' ? 'bg-brand-element/10 text-brand-element'
            : 'bg-bg text-text-secondary'}`}>
          {dispute.status}
        </span>
      </div>

      <div className="rounded-lg bg-bg px-3 py-2">
        <p className="text-xs text-text-secondary mb-0.5">Motivo</p>
        <p className="text-sm text-text">{dispute.motivoAbertura}</p>
      </div>

      {dispute.justificativaRecebedor && (
        <div className="rounded-lg bg-bg px-3 py-2">
          <p className="text-xs text-text-secondary mb-0.5">Contestação do recebedor</p>
          <p className="text-sm text-text">{dispute.justificativaRecebedor}</p>
        </div>
      )}

      {needsJudgment && !showJudge && (
        <button
          onClick={() => setShowJudge(true)}
          className="rounded-lg bg-brand-element px-4 py-2 text-sm font-semibold text-white
            hover:bg-brand-logo transition-colors"
        >
          Julgar disputa
        </button>
      )}

      {needsJudgment && showJudge && (
        <div className="flex flex-col gap-2">
          <textarea
            value={justificativa}
            onChange={(e) => setJustificativa(e.target.value)}
            placeholder="Justificativa da decisão (opcional)"
            maxLength={1000}
            rows={3}
            className="w-full rounded-lg bg-bg border border-bg-input px-3 py-2 text-sm text-text
              placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-brand-element resize-none"
          />
          <div className="flex gap-2">
            <button
              disabled={isLoading}
              onClick={async () => {
                if (await onJudge(dispute.idDisputa, true, justificativa.trim())) setShowJudge(false);
              }}
              className="flex-1 rounded-lg bg-brand-element px-3 py-2 text-sm font-semibold text-white
                hover:bg-brand-logo transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Julgando...' : 'Aprovar estorno'}
            </button>
            <button
              disabled={isLoading}
              onClick={async () => {
                if (await onJudge(dispute.idDisputa, false, justificativa.trim())) setShowJudge(false);
              }}
              className="flex-1 rounded-lg border border-text-negative/40 px-3 py-2 text-sm font-medium
                text-text-negative hover:bg-text-negative/10 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Julgando...' : 'Recusar estorno'}
            </button>
            <button
              onClick={() => setShowJudge(false)}
              className="rounded-lg border border-bg-input px-3 py-2 text-sm font-medium text-text-secondary
                hover:bg-bg-input transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
