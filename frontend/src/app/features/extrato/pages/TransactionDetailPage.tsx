'use client';

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { useSession } from '@/app/core/auth/SessionProvider';
import { OpenDisputeModal } from '@/app/features/disputes/components/OpenDisputeModal';
import { Button } from '@/app/shared/components/ui/button';
import { getApiErrorMessage } from '@/app/shared/lib/apiError';
import type { PixTransactionResponse } from '@/app/shared/types/api.types';
import { PixReceiptDetails } from '../components/PixReceiptDetails';
import { extratoService } from '../services/extrato.service';

export function TransactionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { account, reload } = useSession();
  const [transaction, setTransaction] = useState<PixTransactionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [disputeOpen, setDisputeOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    let current = true;
    setTransaction(null);
    setError(null);
    setDisputeOpen(false);
    setIsLoading(true);

    extratoService.getTransaction(id)
      .then((result) => { if (current) setTransaction(result); })
      .catch((err) => { if (current) setError(getApiErrorMessage(err, 'Não foi possível carregar o comprovante.')); })
      .finally(() => { if (current) setIsLoading(false); });

    return () => { current = false; };
  }, [id]);

  const status = transaction?.transacaoEstornada ? 'Estornado' : transaction?.estorno ? 'Estorno Pix' : 'Concluído';
  const direction = transaction?.contaOrigemId === account?.id ? 'Pix enviado' :
    transaction?.contaDestinoId === account?.id ? 'Pix recebido' : 'Transação Pix';

  return (
    <section className="mx-auto flex max-w-xl flex-col gap-5 p-6">
      <Link to="/extrato" className="inline-flex w-fit items-center gap-2 text-sm text-text-secondary hover:text-text">
        <ArrowLeft size={20} /> Voltar ao extrato
      </Link>

      {id && isLoading && <p role="status" className="text-sm text-text-secondary">Carregando comprovante...</p>}
      {(!id || (!isLoading && !transaction)) && (
        <p role="alert" className="text-sm text-text-negative">{error || 'Transação não encontrada.'}</p>
      )}

      {transaction && (
        <>
          <header className="flex flex-col gap-2 rounded-xl bg-bg-input p-4">
            <h1 className="text-xl font-semibold text-text">{direction}</h1>
            <p className="text-2xl font-bold text-text">
              {transaction.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </p>
            <p className={`text-sm ${transaction.transacaoEstornada ? 'text-text-warning' : 'text-text-secondary'}`}>{status}</p>
          </header>

          <PixReceiptDetails transaction={transaction} />

          {transaction.idDisputa && <Button asChild variant="outline"><Link to="/disputas">Acompanhar disputa</Link></Button>}
          {transaction.podeAbrirDisputa && <Button onClick={() => setDisputeOpen(true)}>Abrir disputa</Button>}
          {disputeOpen && transaction.podeAbrirDisputa && (
            <OpenDisputeModal
              transactionId={transaction.idTransacao}
              valor={transaction.valor}
              onClose={() => setDisputeOpen(false)}
              onSuccess={() => {
                setDisputeOpen(false);
                void reload();
                navigate('/disputas');
              }}
            />
          )}
        </>
      )}
    </section>
  );
}
