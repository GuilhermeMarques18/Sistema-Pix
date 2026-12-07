'use client';

export function DashboardHeader() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-8 mb-6">
      {/* Decoração de fundo */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-32 w-64 h-64 bg-pink-500/20 rounded-full blur-2xl"></div>
      
      {/* Ilustração do celular (opcional - pode adicionar depois) */}
      <div className="absolute right-8 top-1/2 -translate-y-1/2 opacity-20">
        <div className="w-48 h-80 bg-white/10 rounded-3xl"></div>
      </div>

      {/* Conteúdo */}
      <div className="relative z-10 max-w-2xl">
        <h1 className="text-3xl font-bold text-white mb-2">
          Pix descomplicado,
          <br />
          para você ir mais longe.
        </h1>
        <p className="text-white/90 text-base">
          Realize, receba e gerencie suas transações de forma rápida e segura.
        </p>
      </div>
    </div>
  );
}
