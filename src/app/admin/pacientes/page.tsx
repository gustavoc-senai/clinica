'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Paciente {
  id: number;
  nome_completo: string;
  email: string;
  telefone: string;
  data_nascimento: string;
  cpf: string;
  created_at: string;
  ativo: boolean;
}

export default function AdminPacientes() {
  const router = useRouter();
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    cpf: '',
    data_nascimento: ''
  });

  useEffect(() => {
    const adminToken = sessionStorage.getItem('adminToken');
    if (!adminToken) {
      router.push('/login');
      return;
    }
    carregarPacientes();
  }, []);

  const carregarPacientes = async () => {
    try {
      const response = await fetch('/api/admin/pacientes');
      const data = await response.json();
      setPacientes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erro ao carregar pacientes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
        ? '/api/admin/pacientes' 
        : `/api/admin/pacientes/${selectedId}`;
      
      const method = modalMode === 'create' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert(modalMode === 'create' ? '✅ Paciente cadastrado com sucesso!' : '✅ Paciente atualizado com sucesso!');
        setShowModal(false);
        setFormData({
          nome: '',
          email: '',
          telefone: '',
          cpf: '',
          data_nascimento: ''
        });
        carregarPacientes();
      } else {
        alert('❌ Erro ao salvar paciente');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este paciente?')) return;

    try {
      const response = await fetch(`/api/admin/pacientes/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('✅ Paciente removido com sucesso!');
        carregarPacientes();
      } else {
        alert('❌ Erro ao remover paciente');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    }
  };

  const handleEdit = (paciente: Paciente) => {
    setModalMode('edit');
    setSelectedId(paciente.id);
    setFormData({
      nome: paciente.nome_completo || '',
      email: paciente.email || '',
      telefone: paciente.telefone || '',
      cpf: paciente.cpf || '',
      data_nascimento: paciente.data_nascimento || ''
    });
    setShowModal(true);
  };

  const handleCreate = () => {
    setModalMode('create');
    setSelectedId(null);
    setFormData({
      nome: '',
      email: '',
      telefone: '',
      cpf: '',
      data_nascimento: ''
    });
    setShowModal(true);
  };

  const pacientesFiltrados = pacientes.filter(p =>
    p.nome_completo?.toLowerCase().includes(busca.toLowerCase()) ||
    p.email?.toLowerCase().includes(busca.toLowerCase())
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
            <h1 className="text-3xl font-bold text-gray-800">👥 Pacientes</h1>
            <p className="text-gray-400">Gerenciar todos os pacientes</p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <div className="flex-1 sm:flex-initial">
              <input
                type="text"
                placeholder="Buscar paciente..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full sm:w-64 px-4 py-2.5 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 transition-all"
              />
            </div>
            <button
              onClick={handleCreate}
              className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-all whitespace-nowrap"
            >
              ➕ Novo Paciente
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Paciente</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">E-mail</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Telefone</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pacientesFiltrados.length > 0 ? (
                  pacientesFiltrados.map((paciente) => (
                    <tr key={paciente.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                            {paciente.nome_completo?.charAt(0) || 'P'}
                          </div>
                          <span className="font-medium text-gray-800">{paciente.nome_completo}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{paciente.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{paciente.telefone}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          paciente.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {paciente.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(paciente)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Editar"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDelete(paciente.id)}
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
                      {busca ? 'Nenhum paciente encontrado para esta busca' : 'Nenhum paciente cadastrado'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal de Cadastro/Edição */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {modalMode === 'create' ? '➕ Novo Paciente' : '✏️ Editar Paciente'}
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
                <label className="text-sm font-semibold text-gray-700 block mb-1">CPF</label>
                <input
                  type="text"
                  name="cpf"
                  value={formData.cpf}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Data de Nascimento</label>
                <input
                  type="date"
                  name="data_nascimento"
                  value={formData.data_nascimento}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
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