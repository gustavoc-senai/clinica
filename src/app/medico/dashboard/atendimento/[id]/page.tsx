'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface ConsultaAtendimento {
  id: number;
  paciente: string;
  paciente_id: number;
  medico: string;
  especialidade: string;
  data: string;
  hora: string;
  motivo: string;
}

interface ProntuarioPaciente {
  id: number;
  data: string;
  diagnostico: string;
}

export default function AtendimentoMedico() {
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [consulta, setConsulta] = useState<ConsultaAtendimento | null>(null);
  const [historico, setHistorico] = useState<ProntuarioPaciente[]>([]);
  const [formData, setFormData] = useState({
    diagnostico: '',
    exames: '',
    prescricao: '',
    observacoes: ''
  });

  useEffect(() => {
    const medicoToken = sessionStorage.getItem('medicoToken');
    if (!medicoToken) {
      router.push('/login');
      return;
    }
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const response = await fetch(`/api/medico/atendimento/${params.id}`);
      const data = await response.json();
      setConsulta(data.consulta);
      setHistorico(data.historico || []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`/api/medico/atendimento/${params.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          status: 'REALIZADA'
        }),
      });

      if (response.ok) {
        alert('✅ Atendimento concluído com sucesso!');
        router.push('/medico/dashboard');
      } else {
        alert('❌ Erro ao finalizar atendimento');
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
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!consulta) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-600">Consulta não encontrada</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/medico/dashboard" className="text-green-600 hover:text-green-800 mb-6 inline-block">
          ← Voltar ao dashboard
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Informações da consulta */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h2 className="font-bold text-gray-800 mb-4">📋 Informações</h2>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-400">Paciente</p>
                  <p className="font-medium text-gray-800">{consulta.paciente}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Data</p>
                  <p className="font-medium text-gray-800">{consulta.data}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Horário</p>
                  <p className="font-medium text-gray-800">{consulta.hora}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Especialidade</p>
                  <p className="font-medium text-gray-800">{consulta.especialidade}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Motivo</p>
                  <p className="text-gray-600 text-sm">{consulta.motivo || 'Não informado'}</p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100">
                <h3 className="font-bold text-gray-800 mb-3">📜 Histórico</h3>
                {historico.length > 0 ? (
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {historico.map((item) => (
                      <div key={item.id} className="bg-gray-50 p-3 rounded-xl">
                        <p className="text-xs text-gray-400">{item.data}</p>
                        <p className="text-sm text-gray-600">{item.diagnostico}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">Nenhum histórico registrado</p>
                )}
              </div>
            </div>
          </div>

          {/* Formulário de atendimento */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">📝 Atendimento</h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">
                    Diagnóstico *
                  </label>
                  <textarea
                    name="diagnostico"
                    required
                    rows={3}
                    value={formData.diagnostico}
                    onChange={handleChange}
                    placeholder="Descreva o diagnóstico..."
                    className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 bg-white outline-none focus:border-green-400 transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">
                    Exames Solicitados
                  </label>
                  <textarea
                    name="exames"
                    rows={3}
                    value={formData.exames}
                    onChange={handleChange}
                    placeholder="Liste os exames solicitados..."
                    className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 bg-white outline-none focus:border-green-400 transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">
                    Prescrição
                  </label>
                  <textarea
                    name="prescricao"
                    rows={3}
                    value={formData.prescricao}
                    onChange={handleChange}
                    placeholder="Descreva a prescrição médica..."
                    className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 bg-white outline-none focus:border-green-400 transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">
                    Observações
                  </label>
                  <textarea
                    name="observacoes"
                    rows={2}
                    value={formData.observacoes}
                    onChange={handleChange}
                    placeholder="Observações adicionais..."
                    className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 bg-white outline-none focus:border-green-400 transition-all resize-none"
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className={`flex-1 bg-green-600 text-white py-3.5 rounded-2xl font-bold text-lg transition-all ${
                      loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-green-700'
                    }`}
                  >
                    {loading ? 'Salvando...' : '✅ Concluir Atendimento'}
                  </button>
                  <Link
                    href="/medico/dashboard"
                    className="flex-1 border-2 border-gray-200 text-gray-600 py-3.5 rounded-2xl font-bold text-center hover:bg-gray-50 transition-all"
                  >
                    Cancelar
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}