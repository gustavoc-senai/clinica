'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AgendamentoPage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem('usuarioLogado');
    setIsLoggedIn(!!user);
  }, []);

  if (isLoggedIn) {
    router.push('/paciente/agendar');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center">
        <div className="text-6xl mb-6">🔒</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Agendamento de Consulta</h1>
        <p className="text-gray-600 mb-6">
          Para agendar uma consulta, você precisa estar logado no sistema.
        </p>
        <div className="space-y-3">
          <Link
            href="/login"
            className="block w-full bg-blue-600 text-white py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all"
          >
            Fazer Login
          </Link>
          <Link
            href="/cadastro"
            className="block w-full border-2 border-blue-600 text-blue-600 py-3 rounded-2xl font-bold hover:bg-blue-50 transition-all"
          >
            Criar Conta
          </Link>
          <Link
            href="/"
            className="block w-full text-gray-400 py-2 hover:text-gray-600 transition-all text-sm"
          >
            Voltar para a Home
          </Link>
        </div>
      </div>
    </div>
  );
}