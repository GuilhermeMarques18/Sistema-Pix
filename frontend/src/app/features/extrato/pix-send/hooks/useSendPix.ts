'use client';

import { useCallback, useRef, useState } from 'react';
import axios from 'axios';
import { useSession } from '@/app/core/auth/SessionProvider';
import { userService } from '@/app/shared/services/user.service';
import { getApiErrorMessage } from '@/app/shared/lib/apiError';
import { normalizePixKey } from '@/app/shared/lib/pixKey';
import type { AccountSummary, PixKeyType, PixTransactionResponse } from '@/app/shared/types/api.types';
import { pixSendService } from '../services/pix-send.service';
import { readPendingPix, savePendingPix, clearPendingPix } from '../lib/pendingPix';
import { capturePixLocation } from '../lib/pixLocation';
import { centsToDecimal, moneyToCents } from '../lib/money';
import type { SendPixFlowData, SendPixStep } from '../types/pix-send.types';

const steps: SendPixStep[] = ['inserir-chave', 'confirmar-conta', 'inserir-valor', 'confirmar-valor', 'confirmar-dados', 'digitar-senha', 'sucesso'];
function initialData(account: AccountSummary | null): SendPixFlowData {
  return {
    chavePix: '', keyType: null, contaDestinoId: '', recipientName: '', recipientDocument: null,
    valor: 0, descricao: '', availableBalance: account?.availableBalance ?? 0,
    blockedBalance: account?.blockedBalance ?? 0, pixLimit: account?.pixLimit ?? 0,
    accountStatus: account?.status ?? 'BLOQUEADA',
    location: null, locationCaptureAttempted: false,
  };
}

function createPixRequestId(): string {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

export function useSendPix(onSuccess?: () => Promise<unknown>, scheduled = false) {
  const { account } = useSession();
  const [pending] = useState(() => account ? readPendingPix(account.id, scheduled) : null);
  const [step, setStep] = useState<SendPixStep>(pending ? 'digitar-senha' : 'inserir-chave');
  const [flowData, setFlowData] = useState<SendPixFlowData>(pending?.flowData ?? initialData(account));
  const [receipt, setReceipt] = useState<PixTransactionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [outcomeUnknown, setOutcomeUnknown] = useState(!!pending);
  const [error, setError] = useState<string | null>(pending ? (scheduled ? 'Há um agendamento com resultado não confirmado nesta aba. Confirme sua senha para consultar ou concluir o mesmo pedido.' : 'Há um envio pendente nesta aba. Confirme sua senha para consultar ou concluir o mesmo pedido.') : null);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'requesting' | 'captured' | 'denied' | 'unavailable'>('idle');
  const [locationMessage, setLocationMessage] = useState('A localização é opcional; o PIX continuará mesmo se não for compartilhada.');
  const requestId = useRef(pending?.requestId ?? createPixRequestId());
  const busy = useRef(false);

  const submitKey = async (key: string, type: PixKeyType) => {
    if (busy.current || outcomeUnknown || !account) return;
    busy.current = true;
    setIsLoading(true);
    setError(null);
    try {
      const source = await userService.getMyAccount();
      if (source.id !== account.id) throw new Error('A sessão da conta mudou. Abra o envio novamente.');
      if (source.status === 'BLOQUEADA') throw new Error('Sua conta está bloqueada. Acesse os ajustes da conta.');
      const canonicalKey = normalizePixKey(type, key);
      const recipient = await pixSendService.resolveRecipient(type, canonicalKey);
      if (recipient.contaDestinoId === source.id) throw new Error('Não é possível enviar Pix para sua própria conta.');
      requestId.current = createPixRequestId();
      setFlowData({
        ...initialData(source), chavePix: recipient.chave, keyType: recipient.tipo,
        contaDestinoId: recipient.contaDestinoId, recipientName: recipient.nome, recipientDocument: recipient.documentoMascarado,
      });
      setStep('confirmar-conta');
    } catch (err) {
      setError(err instanceof Error && !axios.isAxiosError(err) ? err.message : getApiErrorMessage(err));
    } finally {
      busy.current = false;
      setIsLoading(false);
    }
  };

  const submitValor = (value: number, description: string, localDate?: string) => {
    if (busy.current || outcomeUnknown || receipt) return;
    const cents = moneyToCents(value);
    if (!Number.isFinite(value) || !Number.isSafeInteger(cents) || cents <= 0 || Math.abs(value * 100 - cents) > 0.001) {
      setError('Informe um valor positivo com até duas casas decimais.'); return;
    }
    if (!scheduled && cents > moneyToCents(flowData.availableBalance)) { setError('Saldo disponível insuficiente. Valores retidos não podem ser enviados.'); return; }
    if (flowData.pixLimit > 0 && cents > moneyToCents(flowData.pixLimit)) { setError('O valor excede seu limite por Pix.'); return; }
    if (description.trim().length > 100) { setError('Use no máximo 100 caracteres na descrição.'); return; }
    const date = localDate ? new Date(localDate) : null;
    if (scheduled && (!date || !Number.isFinite(date.getTime()) || date.getTime() <= Date.now())) { setError('Informe uma data e hora futuras para o agendamento.'); return; }
    requestId.current = createPixRequestId();
    setFlowData((current) => ({ ...current, valor: value, descricao: description.trim(), scheduledAt: date?.toISOString() }));
    setError(null);
    setStep('confirmar-valor');
  };

  const submitSenha = async (password: string) => {
    if (busy.current || !account || !flowData.keyType || !flowData.contaDestinoId) return;
    if (!password || password.length < 6) { setError('Informe sua senha de acesso.'); return; }
    if (scheduled && !outcomeUnknown && (!flowData.scheduledAt || Date.parse(flowData.scheduledAt) <= Date.now())) {
      setError('A data do agendamento deve ser futura. Volte e escolha outra data.'); return;
    }
    busy.current = true;
    setIsLoading(true);
    setError(null);
    try {
      let requestFlowData = flowData;
      if (!flowData.locationCaptureAttempted) {
        setLocationStatus('requesting');
        setLocationMessage('Obtendo localização. Se você não autorizar, poderá continuar normalmente.');
        const capture = await capturePixLocation();
        requestFlowData = {
          ...flowData,
          location: capture.location,
          locationCaptureAttempted: true,
          locationCaptureStatus: capture.status,
        };
        setFlowData(requestFlowData);
        setLocationStatus(capture.status);
        setLocationMessage(capture.status === 'captured'
          ? 'Localização capturada para registrar esta transação.'
          : 'Localização não compartilhada. O PIX continuará normalmente.');
      } else {
        const status = flowData.locationCaptureStatus ?? (flowData.location ? 'captured' : 'unavailable');
        setLocationStatus(status);
        setLocationMessage(status === 'captured'
          ? 'Localização capturada para registrar esta transação.'
          : 'Localização não compartilhada. O PIX continuará normalmente.');
      }

      // Guardar os dados de replay, inclusive localização opcional, nunca a senha.
      if (!savePendingPix({
        version: 1,
        sourceAccountId: account.id,
        requestId: requestId.current,
        flowData: requestFlowData,
      }, scheduled)) {
        setError('Não foi possível preparar a recuperação do envio. Habilite o armazenamento desta aba e tente novamente.');
        return;
      }

      const payload = {
        chavePix: requestFlowData.chavePix, tipoChave: requestFlowData.keyType!, contaDestinoId: requestFlowData.contaDestinoId,
        valor: centsToDecimal(moneyToCents(requestFlowData.valor)), descricao: requestFlowData.descricao || null,
        password, idempotencyKey: requestId.current,
        ...(requestFlowData.location ? { location: requestFlowData.location } : {}),
      };
      const result = scheduled
        ? await pixSendService.schedulePix({ ...payload, scheduledAt: requestFlowData.scheduledAt! })
        : await pixSendService.sendPix(payload);
      clearPendingPix(account.id, scheduled);
      setOutcomeUnknown(false);
      if (!scheduled) setReceipt(result as PixTransactionResponse);
      setStep('sucesso');
      // Uma falha na atualização de tela não deve transformar Pix confirmado em falha de envio.
      if (onSuccess) {
        try { await onSuccess(); } catch { setRefreshError('Operação confirmada. Não foi possível atualizar a conta; tente novamente.'); }
      }
    } catch (err) {
      const uncertain = !axios.isAxiosError(err) || !err.response || err.response.status >= 500;
      setOutcomeUnknown(uncertain || (scheduled && outcomeUnknown));
      if (uncertain) {
        setError(scheduled ? 'O resultado do agendamento não foi confirmado. Digite a senha e tente novamente para consultar ou concluir o mesmo pedido.' : 'O resultado do envio ainda não foi confirmado. Digite a senha e tente novamente para consultar ou concluir o mesmo pedido, sem duplicar o débito.');
      } else if (scheduled && outcomeUnknown) {
        setError(`${getApiErrorMessage(err, 'Não foi possível recuperar o agendamento.')} O resultado do pedido original continua não confirmado; tente novamente.`);
      } else {
        clearPendingPix(account.id, scheduled);
        setError(getApiErrorMessage(err, 'Não foi possível realizar a transferência.'));
      }
    } finally {
      busy.current = false;
      setIsLoading(false);
    }
  };

  const goBack = () => {
    if (busy.current || outcomeUnknown) return;
    setStep((current) => steps[Math.max(0, steps.indexOf(current) - 1)]);
    setError(null);
  };

  const reset = async () => {
    if (busy.current || outcomeUnknown || !account) return;
    busy.current = true;
    setIsLoading(true);
    setRefreshError(null);
    try {
      const freshAccount = await userService.getMyAccount();
      setFlowData(initialData(freshAccount));
      setLocationStatus('idle');
      setLocationMessage('A localização é opcional; o PIX continuará mesmo se não for compartilhada.');
      requestId.current = createPixRequestId();
      setReceipt(null);
      setError(null);
      setStep('inserir-chave');
    } catch (err) { setRefreshError(getApiErrorMessage(err)); }
    finally { busy.current = false; setIsLoading(false); }
  };

  const confirmAccount = useCallback(() => { setError(null); setStep('inserir-valor'); }, []);
  const confirmValor = useCallback(() => setStep('confirmar-dados'), []);
  const confirmDados = useCallback(() => setStep('digitar-senha'), []);
  return {
    step, flowData, receipt, isLoading, outcomeUnknown, error, refreshError, locationStatus, locationMessage,
    submitKey, submitValor, submitSenha, confirmAccount, confirmValor, confirmDados, goBack, reset,
  };
}
