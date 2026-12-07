'use client';

import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, Label } from '@/app/shared/components/ui';
import { getApiErrorMessage } from '@/app/shared/lib/apiError';
import { authService } from '../services/auth.service';

export function PasswordPage({ recovery = false }: { recovery?: boolean }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeRequested, setCodeRequested] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const requestingCode = recovery && !codeRequested;
    if (!requestingCode && newPassword !== confirmation) {
      setError('As senhas informadas não coincidem.');
      return;
    }

    setIsLoading(true);
    try {
      if (requestingCode) {
        await authService.requestPasswordRecovery(email);
        setCodeRequested(true);
        return;
      }

      if (recovery) await authService.resetPassword(email, code, newPassword);
      else await authService.changePassword(currentPassword, newPassword);
      authService.logout();
      navigate('/login', { replace: true, state: { passwordUpdated: true } });
    } catch (err) {
      setError(getApiErrorMessage(err, requestingCode ? 'Não foi possível solicitar o código.' : 'Não foi possível alterar a senha.'));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-8">
      <Link to={recovery ? '/login' : '/profile'} className="text-sm text-brand-element hover:underline">{recovery ? 'Voltar ao login' : 'Voltar ao perfil'}</Link>
      <h1 className="my-5 text-xl font-semibold text-text">{recovery ? 'Recuperar senha' : 'Alterar senha'}</h1>
      <form onSubmit={submit} className="flex flex-col gap-3">
        {recovery ? (
          <>
            <Label htmlFor="password-email">E-mail cadastrado</Label>
            <Input id="password-email" type="email" autoComplete="email" required maxLength={255} value={email} disabled={isLoading || codeRequested} onChange={(event) => setEmail(event.target.value)} />
            {codeRequested && (
              <>
                <p role="status" className="text-sm text-text-secondary">Se houver uma conta com esse e-mail, você receberá um código válido por 15 minutos.</p>
                <Label htmlFor="password-code">Código de recuperação</Label>
                <Input id="password-code" autoComplete="one-time-code" required value={code} disabled={isLoading} onChange={(event) => setCode(event.target.value)} />
              </>
            )}
          </>
        ) : (
          <>
            <Label htmlFor="current-password">Senha atual</Label>
            <Input id="current-password" type="password" autoComplete="current-password" required maxLength={72} value={currentPassword} disabled={isLoading} onChange={(event) => setCurrentPassword(event.target.value)} />
          </>
        )}
        {(!recovery || codeRequested) && (
          <>
            <Label htmlFor="new-password">Nova senha</Label>
            <Input id="new-password" type="password" autoComplete="new-password" required minLength={6} maxLength={72} value={newPassword} disabled={isLoading} onChange={(event) => setNewPassword(event.target.value)} />
            <Label htmlFor="password-confirmation">Confirme a nova senha</Label>
            <Input id="password-confirmation" type="password" autoComplete="new-password" required minLength={6} maxLength={72} value={confirmation} disabled={isLoading} onChange={(event) => setConfirmation(event.target.value)} />
          </>
        )}
        {error && <p role="alert" className="text-sm text-text-negative">{error}</p>}
        <Button type="submit" disabled={isLoading}>{isLoading ? 'Aguarde...' : recovery && !codeRequested ? 'Enviar código' : 'Salvar nova senha'}</Button>
        {recovery && codeRequested && (
          <Button type="button" variant="outline" disabled={isLoading} onClick={() => { setCodeRequested(false); setCode(''); setError(null); }}>
            Solicitar outro código
          </Button>
        )}
      </form>
    </section>
  );
}
