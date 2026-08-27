// src/app/paciente/agendar/page.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Medico {
  id: number;
  nome: string;
  especialidade: string;
}

// ========== DADOS MOCKADOS PARA TESTE ==========
const MEDICOS_MOCK: Medico[] = [
  { id: 1, nome: 'Dr. João Silva', especialidade: 'Cardiologia' },
  { id: 2, nome: 'Dra. Maria Souza', especialidade: 'Cardiologia' },
  { id: 3, nome: 'Dr. Carlos Lima', especialidade: 'Ortopedia' },
  { id: 4, nome: 'Dra. Ana Oliveira', especialidade: 'Ortopedia' },
  { id: 5, nome: 'Dr. Pedro Santos', especialidade: 'Dermatologia' },
  { id: 6, nome: 'Dra. Clara Ferreira', especialidade: 'Dermatologia' },
  { id: 7, nome: 'Dr. Roberto Alves', especialidade: 'Neurologia' },
  { id: 8, nome: 'Dra. Beatriz Costa', especialidade: 'Neurologia' },
];

export default function AgendarConsulta() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [carregandoMedicos, setCarregandoMedicos] = useState(true);
  const [usuario, setUsuario] = useState<{ id: number; nome: string } | null>(null);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(false);
  const [especialidadeSelecionada, setEspecialidadeSelecionada] = useState('');
  
  const [formData, setFormData] = useState({
    medico_id: '',
    data: '',
    hora: '',
    motivo: '',
    convenio: ''
  });

  // Carregar usuário
  useEffect(() => {
    const user = localStorage.getItem('usuarioLogado');
    if (!user) {
      router.push('/login');
      return;
    }
    try {
      const userData = JSON.parse(user);
      if (!userData.id) {
        throw new Error('Usuário sem ID');
      }
      setUsuario({ id: userData.id, nome: userData.nome || 'Paciente' });
    } catch (error) {
      console.error('Erro ao ler usuário:', error);
      router.push('/login');
    }
  }, [router]);

  // Carregar médicos - usando MOCK para teste
  useEffect(() => {
    const fetchMedicos = async () => {
      try {
        setCarregandoMedicos(true);
        
        // TENTA CARREGAR DA API
        try {
          const response = await fetch('/api/medicos');
          if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data) && data.length > 0) {
              setMedicos(data);
              setCarregandoMedicos(false);
              return;
            }
          }
        } catch (apiError) {
          console.log('API não disponível, usando dados mockados');
        }
        
        // SE A API FALHAR, USA MOCK
        setMedicos(MEDICOS_MOCK);
        setErro('Usando dados de exemplo (banco de dados indisponível)');
        
      } catch (error) {
        console.error('Erro ao carregar médicos:', error);
        setMedicos(MEDICOS_MOCK);
        setErro('Usando dados de exemplo (banco de dados indisponível)');
      } finally {
        setCarregandoMedicos(false);
      }
    };
    if (usuario) fetchMedicos();
  }, [usuario]);

  // Especialidades únicas
  const especialidades = useMemo(() => {
    const unique = new Set(medicos.map(m => m.especialidade));
    return Array.from(unique).sort();
  }, [medicos]);

  // Médicos filtrados por especialidade
  const medicosFiltrados = useMemo(() => {
    if (!especialidadeSelecionada) return [];
    return medicos.filter(m => m.especialidade === especialidadeSelecionada);
  }, [medicos, especialidadeSelecionada]);

  const handleEspecialidadeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    console.log('🔄 Especialidade selecionada:', value);
    setEspecialidadeSelecionada(value);
    setFormData(prev => ({ ...prev, medico_id: '' }));
    setErro('');
    setSucesso(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErro('');
    setSucesso(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErro('');
    setSucesso(false);

    if (!usuario) {
      setErro('Sessão expirada. Faça login novamente.');
      setLoading(false);
      router.push('/login');
      return;
    }

    if (!formData.medico_id) {
      setErro('Selecione um médico');
      setLoading(false);
      return;
    }
    if (!formData.data) {
      setErro('Selecione uma data');
      setLoading(false);
      return;
    }
    if (!formData.hora) {
      setErro('Selecione uma hora');
      setLoading(false);
      return;
    }

    const payload = {
      paciente_id: usuario.id,
      medico_id: parseInt(formData.medico_id),
      data_consulta: formData.data,
      hora_consulta: formData.hora,
      motivo: formData.motivo.trim(),
      convenio: formData.convenio.trim()
    };

    console.log('📤 Enviando:', payload);

    try {
      const response = await fetch('/api/paciente/agendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      console.log('📥 Resposta:', data);
      
      if (response.ok) {
        setSucesso(true);
        setFormData(prev => ({ ...prev, medico_id: '', data: '', hora: '', motivo: '', convenio: '' }));
        setEspecialidadeSelecionada('');
        setTimeout(() => router.push('/paciente/consultas'), 2000);
      } else {
        setErro(data.error || data.message || 'Erro ao agendar consulta');
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      setErro('Erro de conexão com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  if (carregandoMedicos) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Carregando médicos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho */}
        <div className="mb-8">
          <Link
            href="/paciente/consultas"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors"
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Voltar para minhas consultas
          </Link>
          <h1 className="text-4xl font-extrabold text-gray-800 mt-4 flex items-center gap-2">
            <svg className="w-9 h-9 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Agendar Consulta
          </h1>
          <p className="text-gray-500 mt-1">Preencha os dados abaixo para agendar sua consulta</p>
          {usuario && (
            <div className="mt-2 flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-1.5 rounded-full inline-block">
              <span className="font-medium">👤 Agendando como:</span>
              <span>{usuario.nome}</span>
            </div>
          )}
        </div>

        {/* Formulário */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8">
          {erro && (
            <div className={`px-4 py-3 rounded-xl mb-4 text-sm flex items-start gap-2 ${
              erro.includes('exemplo') 
                ? 'bg-yellow-50 border border-yellow-200 text-yellow-700'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              <span className="text-lg">{erro.includes('exemplo') ? '⚠️' : '❌'}</span>
              <span>{erro}</span>
            </div>
          )}
          {sucesso && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-4 text-sm flex items-start gap-2">
              <span className="text-lg">✅</span>
              <span>Consulta agendada com sucesso! Redirecionando...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Especialidade */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">
                Especialidade *
              </label>
              <select
                value={especialidadeSelecionada}
                onChange={handleEspecialidadeChange}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all bg-white text-gray-900 appearance-none"
                style={{ color: '#1a1a1a' }}
              >
                <option value="" style={{ color: '#6b7280' }}>Selecione uma especialidade</option>
                {especialidades.map((esp) => (
                  <option key={esp} value={esp} style={{ color: '#1a1a1a' }}>
                    {esp}
                  </option>
                ))}
              </select>
            </div>

            {/* Médico */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">
                Médico *
              </label>
              <select
                name="medico_id"
                required
                value={formData.medico_id}
                onChange={handleChange}
                disabled={!especialidadeSelecionada || medicosFiltrados.length === 0}
                className={`w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all bg-white text-gray-900 appearance-none ${
                  !especialidadeSelecionada || medicosFiltrados.length === 0 ? 'opacity-60 cursor-not-allowed' : ''
                }`}
                style={{ color: '#1a1a1a' }}
              >
                <option value="" style={{ color: '#6b7280' }}>
                  {!especialidadeSelecionada 
                    ? 'Primeiro selecione uma especialidade'
                    : medicosFiltrados.length === 0 
                      ? 'Nenhum médico disponível' 
                      : 'Selecione um médico'}
                </option>
                {medicosFiltrados.map((medico) => (
                  <option key={medico.id} value={medico.id} style={{ color: '#1a1a1a' }}>
                    {medico.nome}
                  </option>
                ))}
              </select>
              {especialidadeSelecionada && medicosFiltrados.length === 0 && (
                <p className="text-xs text-amber-600 mt-1">Nenhum médico disponível nesta especialidade</p>
              )}
            </div>

            {/* Data e Hora */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Data *</label>
                <input
                  type="date"
                  name="data"
                  required
                  value={formData.data}
                  onChange={handleChange}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-gray-900 bg-white"
                  style={{ color: '#1a1a1a' }}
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
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-gray-900 bg-white"
                  style={{ color: '#1a1a1a' }}
                />
              </div>
            </div>

            {/* Convênio */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Convênio (opcional)</label>
              <input
                type="text"
                name="convenio"
                value={formData.convenio}
                onChange={handleChange}
                placeholder="Nome do convênio"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-gray-900 bg-white"
                style={{ color: '#1a1a1a' }}
              />
            </div>

            {/* Motivo */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Motivo da consulta</label>
              <textarea
                name="motivo"
                rows={3}
                value={formData.motivo}
                onChange={handleChange}
                placeholder="Descreva o motivo da consulta..."
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none text-gray-900 bg-white transition-all"
                style={{ color: '#1a1a1a' }}
              />
            </div>

            {/* Botões */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                type="submit"
                disabled={loading}
                className={`flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3.5 rounded-xl font-bold text-lg transition-all ${
                  loading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-lg hover:scale-[1.02]'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Agendando...
                  </span>
                ) : (
                  'Agendar Consulta'
                )}
              </button>
              <button
                type="button"
                onClick={() => router.push('/paciente/consultas')}
                className="flex-1 border-2 border-gray-200 text-gray-600 py-3.5 rounded-xl font-bold hover:bg-gray-50 transition-all"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}