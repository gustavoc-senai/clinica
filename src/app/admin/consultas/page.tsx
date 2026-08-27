'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Consulta {
  id: number;
  paciente: string;
  medico: string;
  especialidade: string;
  data: string;
  hora: string;
  status: string;
  motivo: string;
}

export default function AdminConsultas() {
  const router = useRouter();
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('TODAS');
  const [filtroData, setFiltroData] = useState('');

  useEffect(() => {
    const adminToken = sessionStorage.getItem('adminToken');
    if (!adminToken) {
      router.push('/login');
      return;
    }
    carregarConsultas();
  }, []);

  const carregarConsultas = async () => {
    try {
      const response = await fetch('/api/admin/consultas');
      const data = await response.json();
      setConsultas(data);
    } catch (error) {
      console.error('Erro ao carregar consultas:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'AGENDADA': 'bg-yellow-100 text-yellow-700',
      'CONFIRMADA': 'bg-green-100 text-green-700',
      'EM_ANDAMENTO': 'bg-blue-100 text-blue-700',
      'REALIZADA': 'bg-gray-100 text-gray-700',
      'CANCELADA': 'bg-red-100 text-red-700',
      'FALTOU': 'bg-red-100 text-red-700'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };

  const consultasFiltradas = consultas.filter(consulta => {
    const matchBusca = consulta.paciente.toLowerCase().includes(busca.toLowerCase()) ||
                       consulta.medico.toLowerCase().includes(busca.toLowerCase());
    const matchStatus = filtroStatus === 'TODAS' || consulta.status === filtroStatus;
    const matchData = !filtroData || consulta.data === filtroData;
    return matchBusca && matchStatus && matchData;
  });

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">📅 Consultas</h1>
            <p className="text-gray-400">Gerenciar todas as consultas</p>
          </div>
          <Link
            href="/admin/consultas/nova"
            className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-all"
          >
            ➕ Nova Consulta
          </Link>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-1">Buscar</label>
              <input
                type="text"
                placeholder="Paciente ou médico..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 transition-all"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-1">Status</label>
              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 transition-all"
              >
                <option value="TODAS">Todas</option>
                <option value="AGENDADA">Agendada</option>
                <option value="CONFIRMADA">Confirmada</option>
                <option value="EM_ANDAMENTO">Em Andamento</option>
                <option value="REALIZADA">Realizada</option>
                <option value="CANCELADA">Cancelada</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-1">Data</label>
              <input
                type="date"
                value={filtroData}
                onChange={(e) => setFiltroData(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Tabela */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Paciente</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Médico</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Especialidade</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Data/Hora</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {consultasFiltradas.length > 0 ? (
                  consultasFiltradas.map((consulta) => (
                    <tr key={consulta.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm">
                            {consulta.paciente.charAt(0)}
                          </div>
                          <span className="font-medium text-gray-800">{consulta.paciente}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{consulta.medico}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{consulta.especialidade}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {consulta.data} <br />
                        <span className="text-xs text-gray-400">{consulta.hora}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(consulta.status)}`}>
                          {consulta.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Link
                            href={`/admin/consultas/${consulta.id}`}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Visualizar"
                          >
                            👁️
                          </Link>
                          <button className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Editar">
                            ✏️
                          </button>
                          <button className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Cancelar">
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                      Nenhuma consulta encontrada
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}