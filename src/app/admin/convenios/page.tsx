'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Convenio {
  id: number;
  nome: string;
  descricao: string;
  ativo: boolean;
}

export default function AdminConvenios() {
  const router = useRouter();
  const [convenios, setConvenios] = useState<Convenio[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    descricao: ''
  });

  useEffect(() => {
    const adminToken = sessionStorage.getItem('adminToken');
    if (!adminToken) {
      router.push('/login');
      return;
    }
    carregarConvenios();
  }, []);

  const carregarConvenios = async () => {
    try {
      const response = await fetch('/api/admin/convenios');
      const data = await response.json();
      setConvenios(data);
    } catch (error) {
      console.error('Erro ao carregar convênios:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/admin/convenios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert('✅ Convênio cadastrado com sucesso!');
        setShowModal(false);
        setFormData({ nome: '', descricao: '' });
        carregarConvenios();
      } else {
        alert('❌ Erro ao cadastrar convênio');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">💳 Convênios</h1>
            <p className="text-gray-400">Gerenciar convênios aceitos</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-all"
          >
            ➕ Novo Convênio
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {convenios.map((convenio) => (
            <div key={convenio.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-gray-800">{convenio.nome}</h3>
                  <p className="text-sm text-gray-500 mt-1">{convenio.descricao || 'Sem descrição'}</p>
                </div>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  convenio.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {convenio.ativo ? 'Ativo' : 'Inativo'}
                </span>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
                <button className="flex-1 px-3 py-1.5 text-blue-600 border border-blue-600 rounded-lg text-sm font-medium hover:bg-blue-50 transition-all">
                  Editar
                </button>
                <button className="flex-1 px-3 py-1.5 text-red-600 border border-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-all">
                  Desativar
                </button>
              </div>
            </div>
          ))}
        </div>

        {convenios.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <p className="text-gray-400 text-lg">Nenhum convênio cadastrado</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">➕ Novo Convênio</h2>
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
                  placeholder="Ex: Unimed"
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
                  placeholder="Descrição do convênio..."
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
                  {loading ? 'Cadastrando...' : 'Cadastrar'}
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