import { pixKeyLabels } from '@/app/shared/lib/pixKey';
import type { PixTransactionResponse } from '@/app/shared/types/api.types';

export function PixReceiptDetails({ transaction }: { transaction: PixTransactionResponse }) {
  const timestamp = new Date(transaction.dataHora);
  const date = Number.isNaN(timestamp.getTime()) ? 'Data indisponível' : timestamp.toLocaleString('pt-BR');
  const fields = [
    ['ID da transação', transaction.idTransacao],
    ['Data e hora', date],
    ['Quem enviou', transaction.nomeRemetente?.trim() || 'Não informado'],
    ['Quem recebeu', transaction.nomeDestinatario?.trim() || 'Não informado'],
    ['CPF/CNPJ de quem recebeu', transaction.documentoDestinatarioMascarado],
    ['Chave Pix usada', transaction.chavePix?.trim()],
    ['Tipo de chave', transaction.tipoChave && pixKeyLabels[transaction.tipoChave]],
    ['ID da conta de destino', transaction.contaDestinoId],
    ['Descrição', transaction.descricao],
    ['Localização', transaction.location && `${transaction.location.latitude.toFixed(5)}, ${transaction.location.longitude.toFixed(5)}`],
  ];

  return (
    <dl className="space-y-3 rounded-xl bg-bg-input p-4">
      {fields.map(([label, value]) => value && (
        <div key={label}>
          <dt className="text-xs text-text-secondary">{label}</dt>
          <dd className="break-words text-sm text-text">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
