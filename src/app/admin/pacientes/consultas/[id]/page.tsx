'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Consulta {
  id: number;
  paciente: string;
  paciente_id: number;
  medico: string;
  medico_id: number;
  especialidade: string;
  especialidade_id: number;
  data: string;
  hora: string;
  status: string;
  motivo: string;
}

export default function AdminConsultas() {
  const router = useRouter();
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [pacientes, setPacientes] = useState<{id: number, nome: string}[]>([]);
  const [medicos, setMedicos] = useState<{id: number, nome: string, especialidade: string}[]>([]);
  const [especialidades, setEspecialidades] = useState<{id: number, nome: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('TODAS');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    paciente_id: '',
    medico_id: '',
    especialidade_id: '',
    data: '',
    hora: '',
    status: 'AGENDADA',
    motivo: ''
  });

  useEffect(() => {
    const adminToken = sessionStorage.getItem('adminToken');
    if (!adminToken) {
      router.push('/login');
      return;
    }
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const [consultasRes, pacientesRes, medicosRes, especialidadesRes] = await Promise.all([
        fetch('/api/admin/consultas'),
        fetch('/api/admin/pacientes'),
        fetch('/api/medicos'),
        fetch('/api/especialidades')
      ]);
      
      const consultasData = await consultasRes.json();
      const pacientesData = await pacientesRes.json();
      const medicosData = await medicosRes.json();
      const especialidadesData = await especialidadesRes.json();
      
      setConsultas(Array.isArray(consultasData) ? consultasData : []);
      setPacientes(pacientesData.map((p: any) => ({id: p.id, nome: p.nome_completo})));
      setMedicos(medicosData.map((m: any) => ({id: m.id, nome: m.nome_completo, especialidade: m.especialidade})));
      setEspecialidades(especialidadesData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = modalMode === 'create' 
        ? '/api/admin/consultas' 
        : `/api/admin/consultas/${selectedId}`;
      
      const method = modalMode === 'create' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert(modalMode === 'create' ? '✅ Consulta cadastrada com sucesso!' : '✅ Consulta atualizada com sucesso!');
        setShowModal(false);
        setFormData({
          paciente_id: '',
          medico_id: '',
          especialidade_id: '',
          data: '',
          hora: '',
          status: 'AGENDADA',
          motivo: ''
        });
        carregarDados();
      } else {
        alert('❌ Erro ao salvar consulta');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja cancelar esta consulta?')) return;

    try {
      const response = await fetch(`/api/admin/consultas/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('✅ Consulta cancelada com sucesso!');
        carregarDados();
      } else {
        alert('❌ Erro ao cancelar consulta');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    }
  };

  const handleCreate = () => {
    setModalMode('create');
    setSelectedId(null);
    setFormData({
      paciente_id: '',
      medico_id: '',
      especialidade_id: '',
      data: '',
      hora: '',
      status: 'AGENDADA',
      motivo: ''
    });
    setShowModal(true);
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

  const getStatusLabel = (status: string) => {
    const labels = {
      'AGENDADA': 'Agendada',
      'CONFIRMADA': 'Confirmada',
      'EM_ANDAMENTO': 'Em Andamento',
      'REALIZADA': 'Realizada',
      'CANCELADA': 'Cancelada',
      'FALTOU': 'Faltou'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const consultasFiltradas = consultas.filter(c => {
    const matchBusca = c.paciente?.toLowerCase().includes(busca.toLowerCase()) ||
                       c.medico?.toLowerCase().includes(busca.toLowerCase());
    const matchStatus = filtroStatus === 'TODAS' || c.status === filtroStatus;
    return matchBusca && matchStatus;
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">📅 Consultas</h1>
            <p className="text-gray-400">Gerenciar todas as consultas</p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <div className="flex-1 sm:flex-initial">
              <input
                type="text"
                placeholder="Buscar paciente ou médico..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full sm:w-64 px-4 py-2.5 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 transition-all"
              />
            </div>
            <button
              onClick={handleCreate}
              className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-all whitespace-nowrap"
            >
              ➕ Nova Consulta
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-2 mb-6">
          {['TODAS', 'AGENDADA', 'CONFIRMADA', 'EM_ANDAMENTO', 'REALIZADA', 'CANCELADA'].map((status) => (
            <button
              key={status}
              onClick={() => setFiltroStatus(status)}
              className={`px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                filtroStatus === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {status === 'TODAS' ? 'Todas' : getStatusLabel(status)}
            </button>
          ))}
        </div>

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
                            {consulta.paciente?.charAt(0) || 'P'}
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
                          {getStatusLabel(consulta.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Visualizar"
                          >
                            👁️
                          </button>
                          <button
                            onClick={() => handleDelete(consulta.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Cancelar"
                          >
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

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">➕ Nova Consulta</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Paciente *</label>
                <select
                  name="paciente_id"
                  required
                  value={formData.paciente_id}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                >
                  <option value="">Selecione um paciente</option>
                  {pacientes.map((p) => (
                    <option key={p.id} value={p.id}>{p.nome}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Médico *</label>
                <select
                  name="medico_id"
                  required
                  value={formData.medico_id}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                >
                  <option value="">Selecione um médico</option>
                  {medicos.map((m) => (
                    <option key={m.id} value={m.id}>{m.nome} - {m.especialidade}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Especialidade *</label>
                <select
                  name="especialidade_id"
                  required
                  value={formData.especialidade_id}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                >
                  <option value="">Selecione uma especialidade</option>
                  {especialidades.map((e) => (
                    <option key={e.id} value={e.id}>{e.nome}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Data *</label>
                  <input
                    type="date"
                    name="data"
                    required
                    value={formData.data}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Hora *</label>
                  <input
                    type="time"
                    name="hora"
                    required
                    value={formData.hora}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                >
                  <option value="AGENDADA">Agendada</option>
                  <option value="CONFIRMADA">Confirmada</option>
                  <option value="CANCELADA">Cancelada</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Motivo</label>
                <textarea
                  name="motivo"
                  rows={2}
                  value={formData.motivo}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 resize-none"
                />
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className={`flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold transition-all ${
                    loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-700'
                  }`}
                >
                  {loading ? 'Salvando...' : 'Salvar'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-50 transition-all"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}