import { api } from '@/app/core/http';

export type DisputeStatus = 'ABERTA' | 'CONTESTADA' | 'APROVADA' | 'RECUSADA' | 'CANCELADA';

export interface Dispute {
  idDisputa: string;
  idTransacao: string;
  contaSolicitanteId: string;
  contaDestinoId: string;
  valor: number;
  motivoAbertura: string;
  justificativaRecebedor: string | null;
  justificativaAdmin: string | null;
  status: DisputeStatus;
  resolvidoPor: 'ADMIN' | 'OWNER' | 'RECEBEDOR' | 'EMISSOR' | null;
  resolvidoEm: string | null;
  criadoEm: string;
  atualizadoEm: string;
}

export const disputeService = {
  // Usuário comum
  async create(idTransacao: string, motivo: string): Promise<Dispute> {
    const { data } = await api.post<Dispute>('/api/pix/disputas', { idTransacao, motivo });
    return data;
  },

  async listMine(): Promise<Dispute[]> {
    const { data } = await api.get<Dispute[]>('/api/pix/disputas/minhas');
    return data;
  },

  async getById(id: string): Promise<Dispute> {
    const { data } = await api.get<Dispute>(`/api/pix/disputas/${id}`);
    return data;
  },

  async cancel(id: string): Promise<Dispute> {
    const { data } = await api.post<Dispute>(`/api/pix/disputas/${id}/cancelar`);
    return data;
  },

  async accept(id: string): Promise<Dispute> {
    const { data } = await api.post<Dispute>(`/api/pix/disputas/${id}/aceitar`);
    return data;
  },

  async contest(id: string, justificativa: string): Promise<Dispute> {
    const { data } = await api.post<Dispute>(`/api/pix/disputas/${id}/contestar`, { justificativa });
    return data;
  },

  // Admin
  async listAll(status?: DisputeStatus): Promise<Dispute[]> {
    const { data } = await api.get<Dispute[]>('/api/admin/disputas', {
      params: status ? { status } : {},
    });
    return data;
  },

  async judge(id: string, aprovado: boolean, justificativa?: string): Promise<Dispute> {
    const { data } = await api.post<Dispute>(`/api/admin/disputas/${id}/julgar`, {
      aprovado,
      justificativa: justificativa ?? null,
    });
    return data;
  },
};
