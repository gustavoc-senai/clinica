'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Horario {
  id: number;
  medico_id: number;
  medico_nome: string;
  dia_semana: string;
  hora_inicio: string;
  hora_fim: string;
  ativo: boolean;
}

export default function AdminHorarios() {
  const router = useRouter();
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [medicos, setMedicos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    medico_id: '',
    dia_semana: 'SEGUNDA',
    hora_inicio: '08:00',
    hora_fim: '18:00'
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
      const [horariosRes, medicosRes] = await Promise.all([
        fetch('/api/admin/horarios'),
        fetch('/api/admin/medicos')
      ]);
      
      const horariosData = await horariosRes.json();
      const medicosData = await medicosRes.json();
      
      setHorarios(horariosData);
      setMedicos(medicosData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/admin/horarios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert('✅ Horário cadastrado com sucesso!');
        setShowModal(false);
        carregarDados();
      } else {
        alert('❌ Erro ao cadastrar horário');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  const diasSemana = [
    'SEGUNDA', 'TERCA', 'QUARTA', 'QUINTA', 'SEXTA', 'SABADO', 'DOMINGO'
  ];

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
            <h1 className="text-3xl font-bold text-gray-800">🕐 Horários</h1>
            <p className="text-gray-400">Gerenciar horários dos médicos</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-all"
          >
            ➕ Novo Horário
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {medicos.map((medico) => {
            const horariosMedico = horarios.filter(h => h.medico_id === medico.id);
            return (
              <div key={medico.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-gray-800">{medico.nome_completo}</h3>
                      <p className="text-sm text-gray-400">{medico.especialidade}</p>
                    </div>
                    <span className="text-sm text-gray-500">{horariosMedico.length} horários</span>
                  </div>
                </div>

                <div className="divide-y divide-gray-100">
                  {horariosMedico.length > 0 ? (
                    horariosMedico.map((horario) => (
                      <div key={horario.id} className="px-6 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors">
                        <div>
                          <span className="font-medium text-gray-700">{horario.dia_semana}</span>
                          <span className="text-sm text-gray-500 ml-3">
                            {horario.hora_inicio} - {horario.hora_fim}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button className="text-blue-600 hover:bg-blue-50 p-1 rounded-lg transition-colors">✏️</button>
                          <button className="text-red-600 hover:bg-red-50 p-1 rounded-lg transition-colors">🗑️</button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="px-6 py-4 text-center text-gray-400 text-sm">
                      Nenhum horário cadastrado
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">➕ Novo Horário</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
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
                  {medicos.map((medico) => (
                    <option key={medico.id} value={medico.id}>
                      {medico.nome_completo} - {medico.especialidade}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Dia da Semana *</label>
                <select
                  name="dia_semana"
                  required
                  value={formData.dia_semana}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                >
                  {diasSemana.map((dia) => (
                    <option key={dia} value={dia}>{dia}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Início *</label>
                  <input
                    type="time"
                    name="hora_inicio"
                    required
                    value={formData.hora_inicio}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Fim *</label>
                  <input
                    type="time"
                    name="hora_fim"
                    required
                    value={formData.hora_fim}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                  />
                </div>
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