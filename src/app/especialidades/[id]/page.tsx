'use client';

import Image from "next/image";
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface Especialidade {
  id: number;
  nome: string;
  descricao: string;
  icon: string;
  cor: string;
  tempo_medio_consulta: number;
  imagem?: string;
}

interface Medico {
  id: number;
  nome_completo: string;
  crm: string;
  telefone: string;
  email: string;
  biografia: string;
  especialidade: string;
}

export default function EspecialidadeDetalhe() {
  const params = useParams();
  const [especialidade, setEspecialidade] = useState<Especialidade | null>(null);
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    carregarDados();
  }, [params.id]);

  const carregarDados = async () => {
    try {
      setLoading(true);
      setErro('');

      const id = params.id as string;

      const espResponse = await fetch(`/api/especialidades/${id}`);
      
      if (!espResponse.ok) {
        throw new Error('Especialidade não encontrada');
      }
      
      const espData = await espResponse.json();
      
      if (!espData || !espData.id) {
        throw new Error('Dados da especialidade inválidos');
      }
      
      const nomeLimpo = espData.nome.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, '-');
      
      const espComImagem = {
        ...espData,
        imagem: `/${nomeLimpo}.webp`
      };
      
      setEspecialidade(espComImagem);

      const medicosResponse = await fetch(`/api/medicos?especialidade=${id}`);
      
      if (!medicosResponse.ok) {
        throw new Error('Erro ao carregar médicos');
      }
      
      const medicosData = await medicosResponse.json();
      
      setMedicos(Array.isArray(medicosData) ? medicosData : []);

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setErro(error instanceof Error ? error.message : 'Erro ao carregar dados. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const formatarTempo = (minutos: number) => {
    if (!minutos || minutos < 0) return '30 min';
    if (minutos < 60) return `${minutos} min`;
    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;
    return mins > 0 ? `${horas}h${mins}min` : `${horas}h`;
  };

  const corPadrao = '#3b82f6';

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

  if (erro || !especialidade) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">😕</div>
          <p className="text-red-500 text-lg font-medium mb-2">{erro || 'Especialidade não encontrada'}</p>
          <p className="text-gray-400 text-sm mb-6">A especialidade que você está procurando pode ter sido removida ou não existe.</p>
          <div className="flex flex-col gap-3">
            <Link 
              href="/especialidades" 
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-all"
            >
              ← Voltar para especialidades
            </Link>
            <Link 
              href="/" 
              className="text-gray-400 hover:text-gray-600 transition-all text-sm"
            >
              🏠 Ir para a página inicial
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const cor = especialidade.cor || corPadrao;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Link href="/" className="text-gray-400 hover:text-blue-600 transition-colors">
             Início
          </Link>
          <span className="text-gray-300">/</span>
          <Link href="/especialidades" className="text-gray-400 hover:text-blue-600 transition-colors">
            Especialidades
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-600 font-medium">{especialidade.nome}</span>
        </div>
      </div>

      {/* Header da Especialidade com Imagem - Estilo melhorado */}
      <div 
        className="relative overflow-hidden py-16 mt-4"
        style={{ backgroundColor: `${cor}15` }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            {/* Imagem */}
            <div className="w-28 h-28 rounded-2xl overflow-hidden shadow-xl flex-shrink-0 bg-gray-200 border-4 border-white">
              <Image
                src={especialidade.imagem || '/default.webp'}
                alt={especialidade.nome}
                width={112}
                height={112}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/default.webp';
                }}
              />
            </div>
            <div className="text-center md:text-left flex-1">
              <Link 
                href="/especialidades" 
                className="text-gray-500 hover:text-blue-600 text-sm font-medium inline-flex items-center gap-1 mb-3 transition-colors"
              >
                ← Voltar para especialidades
              </Link>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-800">{especialidade.nome}</h1>
              <p className="text-gray-500 mt-2 max-w-2xl text-lg leading-relaxed">
                {especialidade.descricao || 'Descrição não disponível'}
              </p>
              <div className="flex flex-wrap gap-6 mt-4 text-sm">
                <span className="flex items-center gap-2 text-gray-500 bg-white/50 px-4 py-2 rounded-full">
                  <span className="text-blue-600"></span> Tempo médio: {formatarTempo(especialidade.tempo_medio_consulta)}
                </span>
                <span className="flex items-center gap-2 text-gray-500 bg-white/50 px-4 py-2 rounded-full">
                  <span className="text-blue-600"></span> {medicos.length} médico(s) disponível(is)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Médicos */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Médicos de {especialidade.nome}
            </h2>
            <p className="text-gray-400">Selecione um médico para agendar sua consulta</p>
          </div>
          <Link
            href="/paciente/agendar"
            className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 whitespace-nowrap"
          >
             Agendar Consulta
          </Link>
        </div>

        {medicos.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <div className="text-5xl mb-4">👨‍⚕️</div>
            <p className="text-gray-400 text-lg">Nenhum médico disponível para esta especialidade no momento</p>
            <p className="text-gray-400 text-sm mt-2">Tente novamente mais tarde ou entre em contato conosco.</p>
            <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/contato"
                className="text-blue-600 font-medium hover:underline inline-block"
              >
                Falar com atendimento →
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {medicos.map((medico) => (
              <div
                key={medico.id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 group hover:-translate-y-1"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div 
                        className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white flex-shrink-0"
                        style={{ backgroundColor: cor }}
                      >
                        {medico.nome_completo?.charAt(0) || 'M'}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800">{medico.nome_completo || 'Médico'}</h3>
                        <p className="text-sm text-gray-500">CRM: {medico.crm || 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {medico.biografia || 'Especialista com ampla experiência na área.'}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-col gap-1 text-sm text-gray-500">
                    {medico.telefone && <span>📞 {medico.telefone}</span>}
                    {medico.email && <span>✉️ {medico.email}</span>}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
                    <Link
                      href={`/medicos/${medico.id}`}
                      className="flex-1 px-4 py-2 text-blue-600 border border-blue-600 rounded-xl font-medium text-sm text-center hover:bg-blue-50 transition-all"
                    >
                      Ver Perfil
                    </Link>
                    <Link
                      href={`/paciente/agendar?medico=${medico.id}`}
                      className="flex-1 px-4 py-2 text-white rounded-xl font-medium text-sm text-center transition-all hover:shadow-lg"
                      style={{ backgroundColor: cor }}
                    >
                      Agendar
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Call to Action */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 py-20">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Pronto para agendar sua consulta?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Escolha um médico e agende sua consulta com a {especialidade.nome}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/paciente/agendar"
              className="bg-white text-blue-600 px-10 py-4 rounded-2xl font-bold hover:bg-gray-50 transition-all shadow-2xl shadow-black/20 hover:shadow-black/30 transform hover:-translate-y-0.5 text-lg inline-flex items-center gap-2"
            >
              Agendar Consulta →
            </Link>
            <Link
              href="/especialidades"
              className="bg-white/10 backdrop-blur-sm text-white px-10 py-4 rounded-2xl font-semibold hover:bg-white/20 transition-all border border-white/20 text-lg"
            >
              Ver outras especialidades
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}