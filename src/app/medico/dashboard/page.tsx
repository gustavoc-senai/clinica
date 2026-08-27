'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface MedicoData {
  id: number;
  nome: string;
  especialidade: string;
}

interface Consulta {
  id: number;
  paciente: string;
  paciente_id: number;
  horario: string;
  status: string;
  motivo: string;
  data: string;
}

export default function MedicoDashboard() {
  const router = useRouter();
  const [medico, setMedico] = useState<MedicoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [consultasHoje, setConsultasHoje] = useState<Consulta[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [pacientes, setPacientes] = useState<{id: number, nome: string}[]>([]);
  const [formData, setFormData] = useState({
    paciente_id: '',
    data: '',
    hora: '',
    motivo: ''
  });

  useEffect(() => {
    const medicoToken = sessionStorage.getItem('medicoToken');
    if (!medicoToken) {
      router.push('/login');
      return;
    }

    const data = JSON.parse(medicoToken);
    setMedico(data);
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const [consultasRes, pacientesRes] = await Promise.all([
        fetch('/api/medico/consultas/hoje'),
        fetch('/api/medico/pacientes')
      ]);
      
      const consultasData = await consultasRes.json();
      const pacientesData = await pacientesRes.json();
      
      setConsultasHoje(Array.isArray(consultasData) ? consultasData : []);
      setPacientes(pacientesData.map((p: any) => ({id: p.id, nome: p.nome_completo})));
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
      const response = await fetch('/api/medico/consultas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert('✅ Consulta agendada com sucesso!');
        setShowModal(false);
        setFormData({
          paciente_id: '',
          data: '',
          hora: '',
          motivo: ''
        });
        carregarDados();
      } else {
        alert('❌ Erro ao agendar consulta');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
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
      'CANCELADA': 'bg-red-100 text-red-700'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-500 rounded-2xl p-6 md:p-8 mb-8 text-white">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold mb-2">
                👋 Olá, Dr(a). {medico?.nome?.split(' ')[0] || 'Médico'}!
              </h2>
              <p className="text-green-100">{medico?.especialidade || 'Médico'}</p>
            </div>
            <div className="flex gap-3 mt-4 md:mt-0">
              <button
                onClick={() => setShowModal(true)}
                className="bg-white text-green-600 px-6 py-2.5 rounded-xl font-semibold hover:bg-gray-50 transition-all"
              >
                ➕ Nova Consulta
              </button>
              <Link
                href="/medico/atendimento"
                className="bg-white/20 backdrop-blur-sm text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-white/30 transition-all"
              >
                📋 Atender Paciente
              </Link>
            </div>
          </div>
        </div>

        {/* Consultas de hoje */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-green-50 to-emerald-50">
            <div>
              <h3 className="font-bold text-gray-800">📅 Minhas Consultas de Hoje</h3>
              <p className="text-sm text-gray-400">Agendamentos do dia</p>
            </div>
            <Link href="/medico/consultas" className="text-green-600 hover:text-green-700 text-sm font-semibold">
              Ver todas →
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {consultasHoje.length > 0 ? (
              consultasHoje.map((consulta) => (
                <div key={consulta.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-600">
                      {consulta.paciente?.charAt(0) || 'P'}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{consulta.paciente}</p>
                      <p className="text-sm text-gray-400">{consulta.motivo}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-gray-600">{consulta.horario}</span>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(consulta.status)}`}>
                      {consulta.status}
                    </span>
                    <Link
                      href={`/medico/atendimento/${consulta.id}`}
                      className="px-4 py-2 bg-green-600 text-white rounded-xl font-medium text-sm hover:bg-green-700 transition-all"
                    >
                      Atender
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-8 text-center text-gray-400">
                Nenhuma consulta agendada para hoje
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Nova Consulta */}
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
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-green-400"
                >
                  <option value="">Selecione um paciente</option>
                  {pacientes.map((p) => (
                    <option key={p.id} value={p.id}>{p.nome}</option>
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
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-green-400"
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
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-green-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Motivo</label>
                <textarea
                  name="motivo"
                  rows={2}
                  value={formData.motivo}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-green-400 resize-none"
                />
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className={`flex-1 bg-green-600 text-white py-3 rounded-xl font-bold transition-all ${
                    loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-green-700'
                  }`}
                >
                  {loading ? 'Salvando...' : 'Agendar'}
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