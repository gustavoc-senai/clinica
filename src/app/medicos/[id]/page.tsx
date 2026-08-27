'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

interface Medico {
  id: number;
  nome_completo: string;
  crm: string;
  telefone: string;
  email: string;
  biografia: string;
  especialidade: string;
  especialidade_descricao: string;
  cor?: string;
  ativo: boolean;
}

export default function MedicoDetalhePage() {
  const params = useParams();
  const [medico, setMedico] = useState<Medico | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    fetchMedico();
  }, [params.id]);

  const fetchMedico = async () => {
    try {
      setLoading(true);
      setErro('');

      const id = params.id as string;
      
      if (!id || id === 'undefined') {
        throw new Error('ID inválido');
      }

      const response = await fetch(`/api/medicos/${id}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Médico não encontrado');
        }
        throw new Error('Erro ao carregar médico');
      }

      const data = await response.json();
      
      if (!data || !data.id) {
        throw new Error('Dados do médico inválidos');
      }

      setMedico(data);
    } catch (error) {
      console.error('Erro ao buscar médico:', error);
      setErro(error instanceof Error ? error.message : 'Erro ao carregar médico');
      setMedico(null);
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

  if (erro || !medico) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">😕</div>
          <p className="text-red-500 text-lg font-medium mb-2">{erro || 'Médico não encontrado'}</p>
          <p className="text-gray-400 text-sm mb-6">O médico que você está procurando pode ter sido removido.</p>
          <div className="flex flex-col gap-3">
            <Link href="/medicos" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-all">
              ← Voltar para médicos
            </Link>
            <Link href="/" className="text-gray-400 hover:text-gray-600 transition-all text-sm">
              🏠 Ir para a página inicial
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const cor = medico.cor || '#3b82f6';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header com gradiente azul/indigo igual à página inicial */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-24 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-28 h-28 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-5xl font-bold text-white border-4 border-white/30 shadow-2xl">
              {medico.nome_completo?.charAt(0) || 'M'}
            </div>
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white/90 px-4 py-2 rounded-full text-sm font-medium mb-4 border border-white/10">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                {medico.especialidade}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white">{medico.nome_completo}</h1>
              <p className="text-lg text-blue-100 mt-1">CRM: {medico.crm}</p>
              <div className="flex flex-wrap gap-4 mt-3">
                <span className="flex items-center gap-2 text-blue-200 bg-white/10 px-4 py-2 rounded-full text-sm border border-white/10">
                  📞 {medico.telefone || '(11) 99999-9999'}
                </span>
                <span className="flex items-center gap-2 text-blue-200 bg-white/10 px-4 py-2 rounded-full text-sm border border-white/10">
                  ✉️ {medico.email || 'medico@clinica.com'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Link href="/" className="text-gray-400 hover:text-blue-600 transition-colors">
             Início
          </Link>
          <span className="text-gray-300">/</span>
          <Link href="/medicos" className="text-gray-400 hover:text-blue-600 transition-colors">
            Médicos
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-600 font-medium">{medico.nome_completo}</span>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Sobre o médico */}
          <div className="p-8">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="text-blue-600">📋</span> Sobre o médico
              </h2>
              <p className="text-gray-600 leading-relaxed">
                {medico.biografia || 'Sem biografia cadastrada.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="text-blue-600">🏥</span> Especialidade
                </h3>
                <p className="text-gray-600 font-medium">{medico.especialidade}</p>
                <p className="text-sm text-gray-400 mt-1">{medico.especialidade_descricao || 'Descrição não disponível'}</p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="text-blue-600">📞</span> Contato
                </h3>
                <p className="text-gray-600">{medico.telefone || '(11) 99999-9999'}</p>
                <p className="text-gray-600">{medico.email || 'medico@clinica.com'}</p>
              </div>
            </div>

            {/* Ações */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-100">
              <Link
                href={`/paciente/agendar?medico=${medico.id}`}
                className="flex-1 bg-blue-600 text-white py-3.5 rounded-xl font-semibold text-center hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 hover:shadow-blue-300"
              >
                 Agendar Consulta
              </Link>
              <Link
                href="/medicos"
                className="flex-1 border-2 border-blue-600 text-blue-600 py-3.5 rounded-xl font-semibold text-center hover:bg-blue-50 transition-all"
              >
                Ver outros médicos
              </Link>
            </div>

            {/* Voltar para Home */}
            <div className="mt-6 pt-6 border-t border-gray-100">
              <Link 
                href="/" 
                className="text-gray-400 hover:text-blue-600 transition-colors text-sm font-medium inline-flex items-center gap-1"
              >
                 Voltar para a página inicial
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action - igual à página inicial */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 py-20">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Pronto para agendar sua consulta?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Agende sua consulta com {medico.nome_completo.split(' ')[0]} e cuide da sua saúde.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={`/paciente/agendar?medico=${medico.id}`}
              className="bg-white text-blue-600 px-10 py-4 rounded-2xl font-bold hover:bg-gray-50 transition-all shadow-2xl shadow-black/20 hover:shadow-black/30 transform hover:-translate-y-0.5 text-lg inline-flex items-center gap-2"
            >
              Agendar Consulta →
            </Link>
            <Link
              href="/medicos"
              className="bg-white/10 backdrop-blur-sm text-white px-10 py-4 rounded-2xl font-semibold hover:bg-white/20 transition-all border border-white/20 text-lg"
            >
              Ver outros médicos
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}