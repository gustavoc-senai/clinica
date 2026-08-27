'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminRelatorios() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [periodo, setPeriodo] = useState('mes');

  useEffect(() => {
    const adminToken = sessionStorage.getItem('adminToken');
    if (!adminToken) {
      router.push('/login');
      return;
    }
  }, []);

  const gerarRelatorio = async (tipo: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/relatorios/${tipo}?periodo=${periodo}`);
      const data = await response.json();
      
      // Simular download
      alert(`✅ Relatório de ${tipo} gerado com sucesso!\nTotal: ${data.total || 0} registros`);
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      alert('❌ Erro ao gerar relatório');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">📊 Relatórios</h1>
            <p className="text-gray-400">Gerencie os relatórios da clínica</p>
          </div>
        </div>

        {/* Filtro de período */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-8">
          <div className="flex flex-wrap gap-4 items-center">
            <span className="font-semibold text-gray-700">Período:</span>
            <button
              onClick={() => setPeriodo('semana')}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                periodo === 'semana' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Semana
            </button>
            <button
              onClick={() => setPeriodo('mes')}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                periodo === 'mes' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Mês
            </button>
            <button
              onClick={() => setPeriodo('ano')}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                periodo === 'ano' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Ano
            </button>
          </div>
        </div>

        {/* Cards de relatórios */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-3xl">
                👥
              </div>
              <div>
                <h3 className="font-bold text-gray-800">Pacientes</h3>
                <p className="text-sm text-gray-400">Estatísticas de cadastros</p>
              </div>
            </div>
            <button
              onClick={() => gerarRelatorio('pacientes')}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              📥 Gerar Relatório
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-3xl">
                📅
              </div>
              <div>
                <h3 className="font-bold text-gray-800">Consultas</h3>
                <p className="text-sm text-gray-400">Agendamentos e ocupação</p>
              </div>
            </div>
            <button
              onClick={() => gerarRelatorio('consultas')}
              disabled={loading}
              className="w-full bg-green-600 text-white py-2.5 rounded-xl font-semibold hover:bg-green-700 transition-all disabled:opacity-50"
            >
              📥 Gerar Relatório
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center text-3xl">
                💰
              </div>
              <div>
                <h3 className="font-bold text-gray-800">Financeiro</h3>
                <p className="text-sm text-gray-400">Receitas e despesas</p>
              </div>
            </div>
            <button
              onClick={() => gerarRelatorio('financeiro')}
              disabled={loading}
              className="w-full bg-purple-600 text-white py-2.5 rounded-xl font-semibold hover:bg-purple-700 transition-all disabled:opacity-50"
            >
              📥 Gerar Relatório
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center text-3xl">
                👨‍⚕️
              </div>
              <div>
                <h3 className="font-bold text-gray-800">Médicos</h3>
                <p className="text-sm text-gray-400">Desempenho da equipe</p>
              </div>
            </div>
            <button
              onClick={() => gerarRelatorio('medicos')}
              disabled={loading}
              className="w-full bg-orange-600 text-white py-2.5 rounded-xl font-semibold hover:bg-orange-700 transition-all disabled:opacity-50"
            >
              📥 Gerar Relatório
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center text-3xl">
                📋
              </div>
              <div>
                <h3 className="font-bold text-gray-800">Exames</h3>
                <p className="text-sm text-gray-400">Solicitações e resultados</p>
              </div>
            </div>
            <button
              onClick={() => gerarRelatorio('exames')}
              disabled={loading}
              className="w-full bg-red-600 text-white py-2.5 rounded-xl font-semibold hover:bg-red-700 transition-all disabled:opacity-50"
            >
              📥 Gerar Relatório
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-teal-100 rounded-2xl flex items-center justify-center text-3xl">
                📊
              </div>
              <div>
                <h3 className="font-bold text-gray-800">Geral</h3>
                <p className="text-sm text-gray-400">Resumo completo</p>
              </div>
            </div>
            <button
              onClick={() => gerarRelatorio('geral')}
              disabled={loading}
              className="w-full bg-teal-600 text-white py-2.5 rounded-xl font-semibold hover:bg-teal-700 transition-all disabled:opacity-50"
            >
              📥 Gerar Relatório
            </button>
          </div>
        </div>

        {loading && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-3xl p-8 text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="mt-4 text-gray-600 font-medium">Gerando relatório...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}