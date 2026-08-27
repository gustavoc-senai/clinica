'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Especialidade {
  id: number;
  nome: string;
  descricao: string;
  icon: string;
  tempo_medio_consulta: number;
  ativo: boolean;
}

export default function AdminEspecialidades() {
  const router = useRouter();
  const [especialidades, setEspecialidades] = useState<Especialidade[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    icon: '❤️',
    tempo_medio_consulta: 30
  });

  const icones = ['❤️', '🌟', '🦴', '👶', '👩', '🧠', '👁️', '🧘', '🫀', '👂', '🔄', '🍽️'];

  useEffect(() => {
    const adminToken = sessionStorage.getItem('adminToken');
    if (!adminToken) {
      router.push('/login');
      return;
    }
    carregarEspecialidades();
  }, []);

  const carregarEspecialidades = async () => {
    try {
      const response = await fetch('/api/especialidades');
      const data = await response.json();
      setEspecialidades(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erro ao carregar especialidades:', error);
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
        ? '/api/admin/especialidades' 
        : `/api/admin/especialidades/${selectedId}`;
      
      const method = modalMode === 'create' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert(modalMode === 'create' ? '✅ Especialidade cadastrada com sucesso!' : '✅ Especialidade atualizada com sucesso!');
        setShowModal(false);
        setFormData({
          nome: '',
          descricao: '',
          icon: '❤️',
          tempo_medio_consulta: 30
        });
        carregarEspecialidades();
      } else {
        alert('❌ Erro ao salvar especialidade');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta especialidade?')) return;

    try {
      const response = await fetch(`/api/admin/especialidades/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('✅ Especialidade removida com sucesso!');
        carregarEspecialidades();
      } else {
        alert('❌ Erro ao remover especialidade');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    }
  };

  const handleEdit = (esp: Especialidade) => {
    setModalMode('edit');
    setSelectedId(esp.id);
    setFormData({
      nome: esp.nome || '',
      descricao: esp.descricao || '',
      icon: esp.icon || '❤️',
      tempo_medio_consulta: esp.tempo_medio_consulta || 30
    });
    setShowModal(true);
  };

  const handleCreate = () => {
    setModalMode('create');
    setSelectedId(null);
    setFormData({
      nome: '',
      descricao: '',
      icon: '❤️',
      tempo_medio_consulta: 30
    });
    setShowModal(true);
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">🏥 Especialidades</h1>
            <p className="text-gray-400">Gerenciar todas as especialidades</p>
          </div>
          <button
            onClick={handleCreate}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-all"
          >
            ➕ Nova Especialidade
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {especialidades.map((esp) => (
            <div key={esp.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-2xl">
                    {esp.icon || '🏥'}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">{esp.nome}</h3>
                    <p className="text-sm text-gray-400">{esp.tempo_medio_consulta} min</p>
                  </div>
                </div>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  esp.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {esp.ativo ? 'Ativo' : 'Inativo'}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-3">{esp.descricao}</p>
              <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
                <button
                  onClick={() => handleEdit(esp)}
                  className="flex-1 px-3 py-1.5 text-blue-600 border border-blue-600 rounded-lg text-sm font-medium hover:bg-blue-50 transition-all"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(esp.id)}
                  className="flex-1 px-3 py-1.5 text-red-600 border border-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-all"
                >
                  Desativar
                </button>
              </div>
            </div>
          ))}
        </div>

        {especialidades.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <p className="text-gray-400 text-lg">Nenhuma especialidade cadastrada</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {modalMode === 'create' ? '➕ Nova Especialidade' : '✏️ Editar Especialidade'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Nome *</label>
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
                <label className="text-sm font-semibold text-gray-700 block mb-1">Ícone</label>
                <select
                  name="icon"
                  value={formData.icon}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                >
                  {icones.map((icone) => (
                    <option key={icone} value={icone}>{icone}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Tempo Médio (minutos)</label>
                <input
                  type="number"
                  name="tempo_medio_consulta"
                  value={formData.tempo_medio_consulta}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Descrição</label>
                <textarea
                  name="descricao"
                  rows={3}
                  value={formData.descricao}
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