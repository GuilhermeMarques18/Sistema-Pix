'use client';

import { CreditCard, Envelope, DeviceMobile, Hash } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import type { PixKey } from '@/app/features/keys/types';

interface PixKeysCardProps {
  keys: PixKey[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

function getKeyIcon(type: string) {
  switch (type) {
    case 'cpf':
    case 'cnpj':
      return <CreditCard size={20} weight="regular" />;
    case 'email':
      return <Envelope size={20} weight="regular" />;
    case 'phone':
      return <DeviceMobile size={20} weight="regular" />;
    case 'random':
      return <Hash size={20} weight="regular" />;
    default:
      return <Hash size={20} weight="regular" />;
  }
}

function getKeyLabel(type: string) {
  switch (type) {
    case 'cpf':
      return 'CPF';
    case 'cnpj':
      return 'CNPJ';
    case 'email':
      return 'E-mail';
    case 'phone':
      return 'Celular';
    case 'random':
      return 'Chave aleatória';
    default:
      return type;
  }
}

function maskKey(type: string, key: string) {
  if (type === 'cpf') {
    return `•••.${key.slice(-6, -4)}.${key.slice(-4, -2)}-${key.slice(-2)}`;
  }
  if (type === 'email') {
    const [name, domain] = key.split('@');
    return `${name.slice(0, 3)}***@${domain}`;
  }
  if (type === 'phone') {
    return `(${key.slice(0, 2)}) ${key.slice(2, 7)}-${key.slice(7)}`;
  }
  return key;
}

export function PixKeysCard({ keys, isLoading, error, onRetry }: PixKeysCardProps) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-border">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-text">Suas chaves Pix</h3>
        <Link
          to="/keys"
          className="text-sm text-purple-700 hover:text-purple-800 font-medium"
        >
          Gerenciar
        </Link>
      </div>

      {isLoading ? (
        <p role="status" className="text-sm text-text-secondary">Carregando chaves Pix...</p>
      ) : error ? (
        <div role="alert" className="flex flex-col gap-2 text-sm text-text-negative">
          <p>{error}</p>
          <button type="button" onClick={onRetry} className="w-fit text-brand-element hover:underline">Tentar novamente</button>
        </div>
      ) : keys.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-text-secondary mb-4">Você ainda não tem chaves Pix cadastradas</p>
          <Link
            to="/keys/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-700 text-white rounded-lg
              hover:bg-purple-800 transition-colors font-medium text-sm"
          >
            + Cadastrar nova chave
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3 mb-4">
            {keys.slice(0, 3).map((key) => (
              <Link
                key={key.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-bg-input hover:bg-bg-input-hover
                  transition-colors cursor-pointer"
                to={`/keys/${key.id}/edit`}
              >
                <div className="flex-shrink-0 text-purple-700">
                  {getKeyIcon(key.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-text-secondary">{getKeyLabel(key.type)}</p>
                  <p className="text-sm font-medium text-text truncate">
                    {maskKey(key.type, key.value)}
                  </p>
                  {key.status === 'suspended' && <p className="text-xs text-text-warning">Suspensa</p>}
                </div>
                <span aria-hidden="true" className="text-text-secondary">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </Link>
            ))}
          </div>

          <Link
            to="/keys/new"
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-700 text-white
              rounded-lg hover:bg-purple-800 transition-colors font-medium text-sm"
          >
            + Cadastrar nova chave
          </Link>
        </>
      )}
    </div>
  );
}
