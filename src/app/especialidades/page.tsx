'use client';

import Image from "next/image";
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Especialidade {
  id: number;
  nome: string;
  descricao: string;
  icon: string;
  cor: string;
  medicos: number;
  tempo_medio_consulta: number;
  ativo: boolean;
  imagem?: string;
}

export default function EspecialidadesPage() {
  const [especialidades, setEspecialidades] = useState<Especialidade[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('TODAS');
  const [busca, setBusca] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    carregarEspecialidades();
  }, []);

  const carregarEspecialidades = async () => {
    try {
      setLoading(true);
      setErro(null);
      
      const response = await fetch('/api/especialidades');
      
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (Array.isArray(data) && data.length > 0) {
        const especialidadesComImagem = data.map((esp: Especialidade) => {
          const nomeLimpo = esp.nome.toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, '-');
          
          return {
            ...esp,
            imagem: `/${nomeLimpo}.webp`
          };
        });
        setEspecialidades(especialidadesComImagem);
      } else {
        setErro('Nenhuma especialidade encontrada');
        setEspecialidades([]);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar especialidades:', error);
      setErro('Erro ao carregar especialidades. Tente novamente.');
      setEspecialidades([]);
    } finally {
      setLoading(false);
    }
  };

  const categorias = ['TODAS', ...new Set(especialidades.map(esp => esp.nome.charAt(0).toUpperCase()))];

  const especialidadesFiltradas = especialidades.filter(esp => {
    const matchBusca = esp.nome.toLowerCase().includes(busca.toLowerCase()) ||
                       esp.descricao.toLowerCase().includes(busca.toLowerCase());
    const matchFiltro = filtro === 'TODAS' || esp.nome.charAt(0).toUpperCase() === filtro;
    return matchBusca && matchFiltro && esp.ativo;
  });

  const especialidadesAgrupadas = especialidadesFiltradas.reduce((acc, esp) => {
    const letra = esp.nome.charAt(0).toUpperCase();
    if (!acc[letra]) acc[letra] = [];
    acc[letra].push(esp);
    return acc;
  }, {} as Record<string, Especialidade[]>);

  const formatarTempo = (minutos: number) => {
    if (minutos < 60) return `${minutos} min`;
    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;
    return mins > 0 ? `${horas}h${mins}min` : `${horas}h`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando especialidades...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header com gradiente azul/indigo */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative z-10">
          <div className="text-center text-white">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white/90 px-4 py-2 rounded-full text-sm font-medium mb-6 border border-white/10">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              Especialidades
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Nossas <span className="text-cyan-300">Especialidades</span>
            </h1>
            <p className="text-lg text-blue-100 max-w-2xl mx-auto">
              Conheça todas as especialidades oferecidas pela Clinix Flow
            </p>
            
            <div className="max-w-2xl mx-auto mt-8 space-y-4">
              <div className="flex items-center bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 overflow-hidden">
                <input
                  type="text"
                  placeholder="Buscar especialidade por nome ou descrição..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  className="flex-1 px-4 py-3 outline-none text-white placeholder-white/70 bg-transparent"
                />
                <button className="px-4 py-3 bg-white/20 hover:bg-white/30 transition-colors">
                  <span className="text-white text-lg">🔍</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2 justify-center">
                {categorias.map((letra) => (
                  <button
                    key={letra}
                    onClick={() => setFiltro(letra)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                      filtro === letra
                        ? 'bg-white text-blue-600 shadow-lg'
                        : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
                    }`}
                  >
                    {letra}
                  </button>
                ))}
              </div>

              <p className="text-sm text-blue-200">
                {especialidadesFiltradas.length} especialidades encontradas
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Estatísticas */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4 shadow-lg text-center">
            <p className="text-2xl font-bold text-blue-600">{especialidades.filter(e => e.ativo).length}</p>
            <p className="text-sm text-gray-500">Especialidades</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-lg text-center">
            <p className="text-2xl font-bold text-green-600">
              {especialidades.reduce((total, esp) => total + (esp.medicos || 0), 0)}
            </p>
            <p className="text-sm text-gray-500">Médicos</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-lg text-center">
            <p className="text-2xl font-bold text-purple-600">10k+</p>
            <p className="text-sm text-gray-500">Pacientes</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-lg text-center">
            <p className="text-2xl font-bold text-orange-600">98%</p>
            <p className="text-sm text-gray-500">Satisfação</p>
          </div>
        </div>
      </section>

      {erro && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 text-yellow-800 text-sm">
            ⚠️ {erro}
          </div>
        </div>
      )}

      {/* Lista de Especialidades */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {especialidadesFiltradas.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">Nenhuma especialidade encontrada</p>
            <button
              onClick={() => { setBusca(''); setFiltro('TODAS'); }}
              className="mt-2 text-blue-600 font-medium hover:underline"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.keys(especialidadesAgrupadas).sort().map((letra) => (
              <div key={letra}>
                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {letra}
                  </span>
                  <span className="h-px flex-1 bg-gray-200"></span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {especialidadesAgrupadas[letra].map((especialidade) => {
                    const cor = especialidade.cor || '#3b82f6';
                    return (
                      <div
                        key={especialidade.id}
                        className="bg-white rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 group hover:-translate-y-1"
                      >
                        {/* Imagem da especialidade */}
                        <div className="relative w-full h-56 overflow-hidden bg-gray-200">
                          <Image
                            src={especialidade.imagem || '/default.webp'}
                            alt={especialidade.nome}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = '/default.webp';
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                          <div className="absolute top-3 right-3">
                            <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full border border-white/20 text-gray-700">
                              ⏱ {formatarTempo(especialidade.tempo_medio_consulta)}
                            </span>
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                            <h3 className="text-2xl font-bold">{especialidade.nome}</h3>
                            <p className="text-sm text-white/80">{especialidade.medicos || 0} médicos</p>
                          </div>
                        </div>

                        <div className="p-5 bg-white">
                          <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                            {especialidade.descricao}
                          </p>
                          <div className="mt-4 flex items-center justify-between">
                            <div className="flex -space-x-2">
                              {[...Array(Math.min(especialidade.medicos || 0, 4))].map((_, i) => (
                                <div
                                  key={i}
                                  className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-600"
                                >
                                  {String.fromCharCode(65 + i)}
                                </div>
                              ))}
                              {(especialidade.medicos || 0) > 4 && (
                                <div className="w-8 h-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-500">
                                  +{(especialidade.medicos || 0) - 4}
                                </div>
                              )}
                            </div>
                            {/* Botão com cor consistente - usando azul padrão */}
                            <Link
                              href={`/especialidades/${especialidade.id}`}
                              className="px-5 py-2 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-all hover:shadow-lg hover:scale-105"
                            >
                              Ver Médicos
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* FAQ */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-blue-600 font-semibold text-sm uppercase tracking-wider">Dúvidas</span>
            <h2 className="text-3xl font-bold mt-2 text-gray-800">
              Perguntas <span className="text-blue-600">Frequentes</span>
            </h2>
            <div className="w-20 h-1 bg-gradient-to-r from-blue-600 to-blue-400 mx-auto mt-4 rounded-full"></div>
          </div>

          <div className="space-y-4">
            {[
              {
                q: 'Como agendar uma consulta?',
                a: 'Você pode agendar sua consulta através do nosso site, pelo telefone (11) 99999-9999 ou diretamente na recepção da clínica.'
              },
              {
                q: 'Quais formas de pagamento são aceitas?',
                a: 'Aceitamos todos os cartões de crédito, débito, convênios médicos e pagamento em dinheiro.'
              },
              {
                q: 'Preciso de encaminhamento para algumas especialidades?',
                a: 'Algumas especialidades como Cardiologia e Neurologia podem exigir encaminhamento. Consulte nossa recepção para mais informações.'
              },
              {
                q: 'A clínica atende emergências?',
                a: 'Sim, atendemos emergências durante nosso horário de funcionamento. Para emergências graves, recomendamos procurar um pronto-socorro.'
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all">
                <div className="px-6 py-5">
                  <h4 className="font-semibold text-gray-800 text-lg">{faq.q}</h4>
                  <p className="text-sm text-gray-600 mt-2 leading-relaxed">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 py-20">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex justify-center gap-2 mb-4">
            <span className="text-4xl">🏥</span>
            <span className="text-4xl">❤️</span>
            <span className="text-4xl">⭐</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Pronto para cuidar da sua saúde?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Agende sua consulta hoje mesmo e tenha acesso ao melhor atendimento médico.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/paciente/agendar"
              className="bg-white text-blue-600 px-10 py-4 rounded-2xl font-bold hover:bg-gray-50 transition-all shadow-2xl shadow-black/20 hover:shadow-black/30 transform hover:-translate-y-0.5 text-lg inline-flex items-center gap-2"
            >
              Agendar Consulta →
            </Link>
            <Link
              href="/contato"
              className="bg-white/10 backdrop-blur-sm text-white px-10 py-4 rounded-2xl font-semibold hover:bg-white/20 transition-all border border-white/20 text-lg"
            >
              Fale Conosco
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}