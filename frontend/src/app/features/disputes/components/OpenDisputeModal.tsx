'use client';

import { useState } from 'react';
import { X } from '@phosphor-icons/react';
import { Button } from '@/app/shared/components/ui/button';
import { disputeService } from '../services/dispute.service';
import { getApiErrorMessage } from '@/app/shared/lib/apiError';

interface OpenDisputeModalProps {
  transactionId: string;
  valor: number;
  onClose: () => void;
  onSuccess: () => void;
}

function formatBRL(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function OpenDisputeModal({ transactionId, valor, onClose, onSuccess }: OpenDisputeModalProps) {
  const [motivo, setMotivo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (motivo.trim().length < 5) { setError('O motivo deve ter pelo menos 5 caracteres.'); return; }
    setIsLoading(true);
    setError(null);
    try {
      await disputeService.create(transactionId, motivo.trim());
      onSuccess();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Não foi possível abrir a disputa.'));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-bg p-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-text">Abrir disputa</h2>
            <p className="text-sm text-text-secondary">Transação de {formatBRL(valor)}</p>
          </div>
          <button onClick={onClose} disabled={isLoading} className="text-text-secondary hover:text-text transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Aviso */}
        <div className="rounded-xl bg-text-warning/10 border border-text-warning/30 px-4 py-3 mb-4">
          <p className="text-xs text-text-warning leading-relaxed">
            O valor será retido na conta do recebedor enquanto a disputa estiver aberta.
            O prazo para abrir disputas é de <strong>3 dias</strong> após a transação.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-sm font-medium text-text mb-1.5 block" htmlFor="motivo">
              Motivo da disputa
            </label>
            <textarea
              id="motivo"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Descreva o motivo pelo qual você está contestando esta transação..."
              maxLength={500}
              rows={4}
              className="w-full rounded-lg bg-bg-input border border-bg-input px-3 py-2 text-sm text-text
                placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-brand-element resize-none"
            />
            <p className="text-xs text-text-secondary mt-1 text-right">{motivo.length}/500</p>
          </div>

          {error && <p className="text-sm text-text-negative">{error}</p>}

          <div className="flex gap-2">
            <Button type="button" variant="outline" disabled={isLoading} onClick={onClose} className="flex-1">
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading || motivo.trim().length < 5}
              className="flex-1"
            >
              {isLoading ? 'Abrindo...' : 'Abrir disputa'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
