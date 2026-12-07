import { api } from '@/app/core/http';
import { tokenService } from '@/app/core/auth';
import type { LoginFormData } from '../schemas/login.schema';

interface LoginResponse {
  token: string;
}

export const authService = {
  async login(credentials: LoginFormData): Promise<void> {
    const { data } = await api.post<LoginResponse>('/api/auth/login', {
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
    });
    tokenService.set(data.token);
  },

  async requestPasswordRecovery(email: string): Promise<void> {
    await api.post('/api/auth/password/recover', { email: email.trim().toLowerCase() });
  },

  async resetPassword(email: string, code: string, newPassword: string): Promise<void> {
    await api.post('/api/auth/password/reset', { email: email.trim().toLowerCase(), code: code.trim(), newPassword });
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await api.post('/api/auth/password/change', { currentPassword, newPassword });
  },

  logout(): void {
    tokenService.remove();
  },

  isAuthenticated(): boolean {
    return tokenService.exists();
  },
};
