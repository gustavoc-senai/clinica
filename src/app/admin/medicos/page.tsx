'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Medico {
  id: number;
  nome_completo: string;
  crm: string;
  telefone: string;
  email: string;
  especialidade: string;
  biografia: string;
  ativo: boolean;
}

export default function AdminMedicos() {
  const router = useRouter();
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [especialidades, setEspecialidades] = useState<{id: number, nome: string}[]>([]);
  const [formData, setFormData] = useState({
    nome: '',
    crm: '',
    telefone: '',
    email: '',
    especialidade_id: '',
    biografia: ''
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
      const [medicosRes, especialidadesRes] = await Promise.all([
        fetch('/api/admin/medicos'),
        fetch('/api/especialidades')
      ]);
      
      const medicosData = await medicosRes.json();
      const especialidadesData = await especialidadesRes.json();
      
      setMedicos(Array.isArray(medicosData) ? medicosData : []);
      setEspecialidades(Array.isArray(especialidadesData) ? especialidadesData : []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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
        ? '/api/admin/medicos' 
        : `/api/admin/medicos/${selectedId}`;
      
      const method = modalMode === 'create' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert(modalMode === 'create' ? '✅ Médico cadastrado com sucesso!' : '✅ Médico atualizado com sucesso!');
        setShowModal(false);
        setFormData({
          nome: '',
          crm: '',
          telefone: '',
          email: '',
          especialidade_id: '',
          biografia: ''
        });
        carregarDados();
      } else {
        alert('❌ Erro ao salvar médico');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este médico?')) return;

    try {
      const response = await fetch(`/api/admin/medicos/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('✅ Médico removido com sucesso!');
        carregarDados();
      } else {
        alert('❌ Erro ao remover médico');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    }
  };

  const handleEdit = (medico: Medico) => {
    setModalMode('edit');
    setSelectedId(medico.id);
    setFormData({
      nome: medico.nome_completo || '',
      crm: medico.crm || '',
      telefone: medico.telefone || '',
      email: medico.email || '',
      especialidade_id: medico.especialidade || '',
      biografia: medico.biografia || ''
    });
    setShowModal(true);
  };

  const handleCreate = () => {
    setModalMode('create');
    setSelectedId(null);
    setFormData({
      nome: '',
      crm: '',
      telefone: '',
      email: '',
      especialidade_id: '',
      biografia: ''
    });
    setShowModal(true);
  };

  const medicosFiltrados = medicos.filter(m =>
    m.nome_completo?.toLowerCase().includes(busca.toLowerCase()) ||
    m.especialidade?.toLowerCase().includes(busca.toLowerCase())
  );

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
            <h1 className="text-3xl font-bold text-gray-800">👨‍⚕️ Médicos</h1>
            <p className="text-gray-400">Gerenciar todos os médicos</p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <div className="flex-1 sm:flex-initial">
              <input
                type="text"
                placeholder="Buscar médico..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full sm:w-64 px-4 py-2.5 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 transition-all"
              />
            </div>
            <button
              onClick={handleCreate}
              className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-all whitespace-nowrap"
            >
              ➕ Novo Médico
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Médico</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">CRM</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Especialidade</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {medicosFiltrados.length > 0 ? (
                  medicosFiltrados.map((medico) => (
                    <tr key={medico.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold">
                            {medico.nome_completo?.charAt(0) || 'M'}
                          </div>
                          <span className="font-medium text-gray-800">{medico.nome_completo}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{medico.crm}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{medico.especialidade}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          medico.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {medico.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(medico)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Editar"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDelete(medico.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Excluir"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                      {busca ? 'Nenhum médico encontrado para esta busca' : 'Nenhum médico cadastrado'}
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
              <h2 className="text-2xl font-bold text-gray-800">
                {modalMode === 'create' ? '➕ Novo Médico' : '✏️ Editar Médico'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Nome Completo *</label>
                <input
                  type="text"
                  name="nome"
                  required
                  value={formData.nome}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">CRM *</label>
                <input
                  type="text"
                  name="crm"
                  required
                  value={formData.crm}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                />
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
                  {especialidades.map((esp) => (
                    <option key={esp.id} value={esp.id}>{esp.nome}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">E-mail *</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Telefone</label>
                <input
                  type="text"
                  name="telefone"
                  value={formData.telefone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Biografia</label>
                <textarea
                  name="biografia"
                  rows={3}
                  value={formData.biografia}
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