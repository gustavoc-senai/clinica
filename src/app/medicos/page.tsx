'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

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

export default function MedicosPage() {
  const router = useRouter();
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [especialidadeFiltro, setEspecialidadeFiltro] = useState('Todas');
  const [erro, setErro] = useState('');
  const [especialidades, setEspecialidades] = useState<string[]>([]);

  useEffect(() => {
    fetchMedicos();
  }, []);

  const fetchMedicos = async () => {
    try {
      setLoading(true);
      setErro('');

      const response = await fetch('/api/medicos');
      
      if (!response.ok) {
        throw new Error('Erro ao carregar médicos');
      }

      const data = await response.json();
      const medicosArray = Array.isArray(data) ? data : [];
      setMedicos(medicosArray);
      
      // Extrair especialidades únicas
      const especialidadesUnicas = Array.from(
        new Set(medicosArray.map((m: Medico) => m.especialidade).filter(Boolean))
      );
      setEspecialidades(['Todas', ...especialidadesUnicas]);
    } catch (error) {
      console.error('Erro ao buscar médicos:', error);
      setErro('Erro ao carregar médicos. Tente novamente.');
      setMedicos([]);
    } finally {
      setLoading(false);
    }
  };

  // Filtro combinado: busca por nome + especialidade
  const medicosFiltrados = medicos.filter(medico => {
    const matchBusca = medico.nome_completo?.toLowerCase().includes(busca.toLowerCase()) ||
                       medico.especialidade?.toLowerCase().includes(busca.toLowerCase());
    
    const matchEspecialidade = especialidadeFiltro === 'Todas' || 
                               medico.especialidade === especialidadeFiltro;
    
    return matchBusca && matchEspecialidade;
  });

  // Contagem de médicos por especialidade
  const contagemPorEspecialidade = especialidades.reduce((acc, esp) => {
    if (esp === 'Todas') return acc;
    acc[esp] = medicos.filter(m => m.especialidade === esp).length;
    return acc;
  }, {} as Record<string, number>);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando médicos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navegação superior */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link 
                href="/" 
                className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors font-medium"
              >
                <span></span> Início
              </Link>
              <span className="text-gray-300">/</span>
              <span className="text-blue-600 font-medium">Médicos</span>
            </div>
            <div className="flex gap-3">
              <Link
                href="/especialidades"
                className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all text-sm font-medium flex items-center gap-2"
              >
                <span></span> Especialidades
              </Link>
              <Link
                href="/paciente/agendar"
                className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all text-sm font-medium flex items-center gap-2"
              >
                <span></span> Agendar
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Header com gradiente */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 relative z-10">
          <div className="text-center text-white">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white/90 px-4 py-2 rounded-full text-sm font-medium mb-6 border border-white/10">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              Nossa Equipe
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Nossos <span className="text-cyan-300">Médicos</span>
            </h1>
            <p className="text-lg text-blue-100 max-w-2xl mx-auto mb-6">
              Conheça nossa equipe de profissionais altamente qualificados
            </p>
            
            {/* Área de busca com filtro de especialidade */}
            <div className="max-w-3xl mx-auto">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-4">
                <div className="flex flex-col md:flex-row gap-3">
                  {/* Campo de busca por nome */}
                  <div className="flex-1">
                    <div className="flex items-center bg-white/10 rounded-xl border border-white/10 overflow-hidden">
                      <input
                        type="text"
                        placeholder="Buscar médico por nome..."
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                        className="flex-1 px-4 py-3 outline-none text-white placeholder-white/70 bg-transparent"
                      />
                    </div>
                  </div>

                  {/* Filtro de especialidade - CORRIGIDO */}
                  <div className="md:w-64">
                    <select
                      value={especialidadeFiltro}
                      onChange={(e) => setEspecialidadeFiltro(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-gray-300 text-gray-900 outline-none appearance-none cursor-pointer hover:border-blue-400 transition-colors"
                      style={{ color: '#1a1a1a' }} /* Força a cor preta */
                    >
                      {especialidades.map((esp) => (
                        <option key={esp} value={esp} className="text-gray-900">
                          {esp === 'Todas' ? '📋 Todas as especialidades' : `🏥 ${esp}`}
                          {esp !== 'Todas' && contagemPorEspecialidade[esp] !== undefined && 
                            ` (${contagemPorEspecialidade[esp]})`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Tags de especialidades rápidas - CORRIGIDO */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {especialidades.filter(e => e !== 'Todas').slice(0, 6).map((esp) => (
                    <button
                      key={esp}
                      onClick={() => setEspecialidadeFiltro(esp)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        especialidadeFiltro === esp
                          ? 'bg-white text-blue-600'
                          : 'bg-white/20 text-white hover:bg-white/30'
                      }`}
                    >
                      {esp}
                    </button>
                  ))}
                  {especialidades.filter(e => e !== 'Todas').length > 6 && (
                    <button
                      onClick={() => document.getElementById('especialidades-modal')?.scrollIntoView({ behavior: 'smooth' })}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-white/20 text-white hover:bg-white/30 transition-all"
                    >
                      Ver Mais
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mensagem de erro */}
      {erro && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 text-yellow-800 text-sm">
            {erro}
          </div>
        </div>
      )}

      {/* Resultados e estatísticas */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-gray-600">
              <span className="font-bold text-blue-600">{medicosFiltrados.length}</span> médicos encontrados
              {especialidadeFiltro !== 'Todas' && (
                <span className="text-gray-400"> • Especialidade: <span className="text-blue-600 font-medium">{especialidadeFiltro}</span></span>
              )}
              {busca && (
                <span className="text-gray-400"> • Busca: <span className="text-blue-600 font-medium">"{busca}"</span></span>
              )}
            </p>
          </div>
          <button
            onClick={() => {
              setBusca('');
              setEspecialidadeFiltro('Todas');
            }}
            className="text-sm text-gray-400 hover:text-blue-600 transition-colors flex items-center gap-1"
          >
            <span></span> Limpar filtros
          </button>
        </div>
      </div>

      {/* Lista de Médicos */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {medicosFiltrados.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl shadow-sm border border-gray-100">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-gray-400 text-lg">
              {busca || especialidadeFiltro !== 'Todas' 
                ? `Nenhum médico encontrado para os filtros selecionados` 
                : 'Nenhum médico cadastrado'}
            </p>
            {(busca || especialidadeFiltro !== 'Todas') && (
              <button
                onClick={() => {
                  setBusca('');
                  setEspecialidadeFiltro('Todas');
                }}
                className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {medicosFiltrados.map((medico) => (
              <Link
                key={medico.id}
                href={`/medicos/${medico.id}`}
                className="bg-white rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 hover:-translate-y-1 group"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-blue-200">
                        {medico.nome_completo?.charAt(0) || 'M'}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800">{medico.nome_completo || 'Médico'}</h3>
                        <p className="text-sm text-blue-600 font-medium">{medico.especialidade || 'Especialidade'}</p>
                        <p className="text-xs text-gray-400">CRM: {medico.crm || 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {medico.biografia || 'Especialista com ampla experiência na área.'}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                    {medico.telefone && <span>📞 {medico.telefone}</span>}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-semibold text-center hover:bg-blue-700 transition-all group-hover:shadow-lg">
                      Ver Perfil
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Seção de Especialidades */}
      <section id="especialidades-modal" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span className="text-blue-600">🏥</span> Especialidades disponíveis
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {especialidades.filter(e => e !== 'Todas').map((esp) => (
              <button
                key={esp}
                onClick={() => setEspecialidadeFiltro(esp)}
                className={`p-4 rounded-2xl border-2 transition-all text-left ${
                  especialidadeFiltro === esp
                    ? 'border-blue-600 bg-blue-50 text-blue-600'
                    : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50/50 text-gray-700'
                }`}
              >
                <div className="font-medium">{esp}</div>
                <div className="text-sm text-gray-400">{contagemPorEspecialidade[esp] || 0} médicos</div>
              </button>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link
              href="/especialidades"
              className="text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-2"
            >
              Ver todas as especialidades →
            </Link>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 py-20">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Precisa de uma consulta?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Agende sua consulta com um de nossos especialistas
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/paciente/agendar"
              className="bg-white text-blue-600 px-10 py-4 rounded-2xl font-bold hover:bg-gray-50 transition-all shadow-2xl shadow-black/20 hover:shadow-black/30 transform hover:-translate-y-0.5 text-lg inline-flex items-center gap-2"
            >
              Agendar Consulta →
            </Link>
            <Link
              href="/"
              className="bg-white/10 backdrop-blur-sm text-white px-10 py-4 rounded-2xl font-semibold hover:bg-white/20 transition-all border border-white/20 text-lg inline-flex items-center gap-2"
            >
               Voltar ao Início
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}