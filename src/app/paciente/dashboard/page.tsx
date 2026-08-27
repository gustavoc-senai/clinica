'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface PacienteData {
  id: number;
  nome_completo: string;
  email: string;
  telefone: string;
  data_nascimento: string;
}

interface Consulta {
  id: number;
  medico: string;
  especialidade: string;
  data: string;
  hora: string;
  status: string;
  motivo: string;
}

export default function PacienteDashboard() {
  const router = useRouter();
  const [paciente, setPaciente] = useState<PacienteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [consultasProximas, setConsultasProximas] = useState<Consulta[]>([]);
  const [consultasPassadas, setConsultasPassadas] = useState<Consulta[]>([]);
  const [stats, setStats] = useState({
    totalConsultas: 0,
    consultasRealizadas: 0,
    consultasAgendadas: 0,
    medicosAtendidos: 0
  });

  useEffect(() => {
    const user = localStorage.getItem('usuarioLogado');
    if (!user) {
      router.push('/login');
      return;
    }

    const userData = JSON.parse(user);
    setPaciente(userData);
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const response = await fetch('/api/paciente/consultas');
      const data = await response.json();
      
      // Separar consultas em próximas e passadas
      const hoje = new Date().toISOString().split('T')[0];
      const proximas = data.filter((c: Consulta) => 
        c.data >= hoje && c.status !== 'CANCELADA' && c.status !== 'REALIZADA'
      );
      const passadas = data.filter((c: Consulta) => 
        c.data < hoje || c.status === 'REALIZADA' || c.status === 'CANCELADA'
      );

      setConsultasProximas(proximas.slice(0, 3));
      setConsultasPassadas(passadas.slice(0, 3));

      // Estatísticas
      setStats({
        totalConsultas: data.length,
        consultasRealizadas: data.filter((c: Consulta) => c.status === 'REALIZADA').length,
        consultasAgendadas: data.filter((c: Consulta) => c.status === 'AGENDADA' || c.status === 'CONFIRMADA').length,
        medicosAtendidos: new Set(data.map((c: Consulta) => c.medico)).size
      });

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'AGENDADA': 'bg-yellow-100 text-yellow-700',
      'CONFIRMADA': 'bg-green-100 text-green-700',
      'EM_ANDAMENTO': 'bg-blue-100 text-blue-700',
      'REALIZADA': 'bg-gray-100 text-gray-700',
      'CANCELADA': 'bg-red-100 text-red-700',
      'FALTOU': 'bg-red-100 text-red-700'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      'AGENDADA': 'Agendada',
      'CONFIRMADA': 'Confirmada',
      'EM_ANDAMENTO': 'Em Andamento',
      'REALIZADA': 'Realizada',
      'CANCELADA': 'Cancelada',
      'FALTOU': 'Faltou'
    };
    return labels[status as keyof typeof labels] || status;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando seu painel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb - Navegação */}
        <div className="flex flex-wrap items-center gap-2 mb-6 text-sm">
          <Link 
            href="/" 
            className="text-gray-500 hover:text-blue-600 transition-colors font-medium inline-flex items-center gap-1"
          >
            🏠 Início
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-700 font-medium">Dashboard</span>
        </div>

        {/* Header com saudação */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-3xl p-6 md:p-8 mb-8 text-white relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute left-0 bottom-0 w-64 h-64 bg-cyan-400/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-2xl backdrop-blur-sm border border-white/20">
                  👤
                </div>
                <div>
                  <h2 className="text-2xl font-bold">
                    Olá, {paciente?.nome_completo?.split(' ')[0] || 'Paciente'}!
                  </h2>
                  <p className="text-blue-100 text-sm">
                    {new Date().toLocaleDateString('pt-BR', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <Link
                href="/paciente/agendar"
                className="flex-1 md:flex-none bg-white text-blue-600 px-6 py-2.5 rounded-xl font-bold hover:bg-gray-50 transition-all shadow-lg flex items-center justify-center gap-2"
              >
                ➕ Agendar Consulta
              </Link>
              <Link
                href="/paciente/consultas"
                className="flex-1 md:flex-none bg-white/20 backdrop-blur-sm text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-white/30 transition-all border border-white/30 flex items-center justify-center gap-2"
              >
                📋 Ver Todas
              </Link>
            </div>
          </div>
        </div>

        {/* Cards de Estatísticas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-xl">📋</div>
              <div>
                <p className="text-lg font-bold text-gray-800">{stats.totalConsultas}</p>
                <p className="text-xs text-gray-400">Total Consultas</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-xl">✅</div>
              <div>
                <p className="text-lg font-bold text-gray-800">{stats.consultasRealizadas}</p>
                <p className="text-xs text-gray-400">Realizadas</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center text-xl">⏳</div>
              <div>
                <p className="text-lg font-bold text-gray-800">{stats.consultasAgendadas}</p>
                <p className="text-xs text-gray-400">Agendadas</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-xl">👨‍⚕️</div>
              <div>
                <p className="text-lg font-bold text-gray-800">{stats.medicosAtendidos}</p>
                <p className="text-xs text-gray-400">Médicos</p>
              </div>
            </div>
          </div>
        </div>

        {/* Próximas Consultas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-blue-50 to-cyan-50">
              <div>
                <h3 className="font-bold text-gray-800">📅 Próximas Consultas</h3>
                <p className="text-sm text-gray-400">Suas consultas agendadas</p>
              </div>
              <Link href="/paciente/consultas" className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
                Ver todas →
              </Link>
            </div>
            <div className="divide-y divide-gray-100">
              {consultasProximas.length > 0 ? (
                consultasProximas.map((consulta) => (
                  <div key={consulta.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-800">{consulta.medico}</p>
                        <p className="text-sm text-gray-400">{consulta.especialidade}</p>
                      </div>
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(consulta.status)}`}>
                        {getStatusLabel(consulta.status)}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span>📅 {consulta.data}</span>
                      <span>🕐 {consulta.hora}</span>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <Link
                        href={`/paciente/consultas/${consulta.id}`}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Ver Detalhes →
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-6 py-8 text-center text-gray-400">
                  <p>Nenhuma consulta agendada</p>
                  <Link href="/paciente/agendar" className="text-blue-600 font-medium hover:underline mt-2 inline-block">
                    Agendar sua primeira consulta →
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Últimas Consultas Realizadas */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-gray-50 to-gray-100">
              <div>
                <h3 className="font-bold text-gray-800">📋 Últimas Consultas</h3>
                <p className="text-sm text-gray-400">Histórico recente</p>
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {consultasPassadas.length > 0 ? (
                consultasPassadas.map((consulta) => (
                  <div key={consulta.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-800">{consulta.medico}</p>
                        <p className="text-sm text-gray-400">{consulta.especialidade}</p>
                      </div>
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(consulta.status)}`}>
                        {getStatusLabel(consulta.status)}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span>📅 {consulta.data}</span>
                      <span>🕐 {consulta.hora}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-6 py-8 text-center text-gray-400">
                  <p>Nenhuma consulta realizada ainda</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Links Rápidos */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/paciente/prontuario"
            className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all flex items-center gap-4 group"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
              📄
            </div>
            <div>
              <p className="font-semibold text-gray-800">Meu Prontuário</p>
              <p className="text-sm text-gray-400">Histórico médico</p>
            </div>
          </Link>

          <Link
            href="/paciente/exames"
            className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all flex items-center gap-4 group"
          >
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
              🔬
            </div>
            <div>
              <p className="font-semibold text-gray-800">Meus Exames</p>
              <p className="text-sm text-gray-400">Resultados e solicitações</p>
            </div>
          </Link>

          <Link
            href="/paciente/perfil"
            className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all flex items-center gap-4 group"
          >
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
              ⚙️
            </div>
            <div>
              <p className="font-semibold text-gray-800">Meu Perfil</p>
              <p className="text-sm text-gray-400">Dados pessoais</p>
            </div>
          </Link>
        </div>

        {/* Voltar para Home */}
        <div className="mt-8 pt-6 border-t border-gray-200 flex justify-between items-center">
          <Link 
            href="/" 
            className="text-gray-500 hover:text-blue-600 transition-colors text-sm font-medium inline-flex items-center gap-1"
          >
            🏠 Voltar para a página inicial
          </Link>
          <span className="text-xs text-gray-400">
            {stats.totalConsultas} consulta(s) no total
          </span>
        </div>
      </div>
    </div>
  );
}