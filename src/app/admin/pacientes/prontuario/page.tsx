'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Prontuario {
  id: number;
  data: string;
  medico: string;
  tipo: string;
  diagnostico: string;
  exames_solicitados: string;
  observacoes: string;
}

export default function MeuProntuario() {
  const router = useRouter();
  const [prontuarios, setProntuarios] = useState<Prontuario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = localStorage.getItem('usuarioLogado');
    if (!user) {
      router.push('/login');
      return;
    }
    carregarProntuario();
  }, []);

  const carregarProntuario = async () => {
    try {
      const response = await fetch('/api/paciente/prontuario');
      const data = await response.json();
      setProntuarios(data);
    } catch (error) {
      console.error('Erro ao carregar prontuário:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">📋 Meu Prontuário</h1>
            <p className="text-gray-400">Histórico completo de atendimentos</p>
          </div>
          <button
            onClick={() => window.print()}
            className="bg-white border border-gray-200 px-4 py-2 rounded-xl font-medium hover:bg-gray-50 transition-all"
          >
            🖨️ Imprimir
          </button>
        </div>

        <div className="space-y-6">
          {prontuarios.length > 0 ? (
            prontuarios.map((prontuario) => (
              <div key={prontuario.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                  <div>
                    <h3 className="font-bold text-gray-800">{prontuario.tipo}</h3>
                    <p className="text-sm text-gray-400">Dr(a). {prontuario.medico}</p>
                  </div>
                  <span className="text-sm text-gray-500">📅 {prontuario.data}</span>
                </div>

                {prontuario.diagnostico && (
                  <div className="mb-3">
                    <h4 className="text-sm font-semibold text-gray-600">Diagnóstico</h4>
                    <p className="text-gray-700">{prontuario.diagnostico}</p>
                  </div>
                )}

                {prontuario.exames_solicitados && (
                  <div className="mb-3">
                    <h4 className="text-sm font-semibold text-gray-600">Exames Solicitados</h4>
                    <p className="text-gray-700">{prontuario.exames_solicitados}</p>
                  </div>
                )}

                {prontuario.observacoes && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-600">Observações</h4>
                    <p className="text-gray-700">{prontuario.observacoes}</p>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
              <p className="text-gray-400 text-lg">Nenhum registro no prontuário</p>
              <p className="text-sm text-gray-400 mt-2">Seus registros aparecerão aqui após as consultas</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}