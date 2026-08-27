'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminConfiguracoes() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({
    nome_clinica: 'Clínica Saúde+',
    telefone: '(11) 99999-9999',
    email: 'contato@clinica.com',
    endereco: 'Rua da Saúde, 123 - São Paulo',
    horario_seg_sexta: '08:00 - 18:00',
    horario_sabado: '08:00 - 12:00',
    notificacoes_email: true,
    logs_acesso: true,
    modo_manutencao: false
  });

  useEffect(() => {
    const adminToken = sessionStorage.getItem('adminToken');
    if (!adminToken) {
      router.push('/login');
      return;
    }
    carregarConfiguracoes();
  }, []);

  const carregarConfiguracoes = async () => {
    try {
      const response = await fetch('/api/admin/configuracoes');
      const data = await response.json();
      setConfig(data);
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setConfig({
      ...config,
      [e.target.name]: e.target.value
    });
  };

  const handleCheckbox = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfig({
      ...config,
      [e.target.name]: e.target.checked
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/admin/configuracoes', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      });

      if (response.ok) {
        alert('✅ Configurações salvas com sucesso!');
      } else {
        alert('❌ Erro ao salvar configurações');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">⚙️ Configurações</h1>
            <p className="text-gray-400">Gerencie as configurações da clínica</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Perfil da Clínica */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4">🏥 Perfil da Clínica</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Nome da Clínica</label>
                  <input
                    type="text"
                    name="nome_clinica"
                    value={config.nome_clinica}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Telefone</label>
                  <input
                    type="text"
                    name="telefone"
                    value={config.telefone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">E-mail</label>
                  <input
                    type="email"
                    name="email"
                    value={config.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Endereço</label>
                  <input
                    type="text"
                    name="endereco"
                    value={config.endereco}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                  />
                </div>
              </div>
            </div>

            {/* Horários */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4">🕐 Horário de Funcionamento</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Segunda a Sexta</label>
                  <input
                    type="text"
                    name="horario_seg_sexta"
                    value={config.horario_seg_sexta}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Sábado</label>
                  <input
                    type="text"
                    name="horario_sabado"
                    value={config.horario_sabado}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400"
                  />
                </div>
              </div>
            </div>

            {/* Preferências */}
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4">🔔 Preferências</h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="notificacoes_email"
                    checked={config.notificacoes_email}
                    onChange={handleCheckbox}
                    className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">Enviar notificações por e-mail</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="logs_acesso"
                    checked={config.logs_acesso}
                    onChange={handleCheckbox}
                    className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">Manter logs de acesso</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="modo_manutencao"
                    checked={config.modo_manutencao}
                    onChange={handleCheckbox}
                    className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">Modo de manutenção</span>
                </label>
              </div>
            </div>

            <div className="flex gap-4 pt-4 border-t border-gray-200">
              <button
                type="submit"
                disabled={loading}
                className={`flex-1 bg-blue-600 text-white py-3.5 rounded-xl font-bold text-lg transition-all ${
                  loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-700'
                }`}
              >
                {loading ? 'Salvando...' : '💾 Salvar Configurações'}
              </button>
              <button
                type="button"
                onClick={() => carregarConfiguracoes()}
                className="flex-1 border-2 border-gray-200 text-gray-600 py-3.5 rounded-xl font-bold hover:bg-gray-50 transition-all"
              >
                🔄 Restaurar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}