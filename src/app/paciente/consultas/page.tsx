'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Consulta {
  id: number;
  medico: string;
  especialidade: string;
  data: string;
  hora: string;
  status: string;
  motivo: string;
  paciente_id?: number;
  medico_id?: number;
}

interface UsuarioLogado {
  id: number;
  nome: string;
  email: string;
}

export default function MinhasConsultas() {
  const router = useRouter();
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('TODAS');
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(null);

  useEffect(() => {
    const user = localStorage.getItem('usuarioLogado');
    if (!user) {
      router.push('/login');
      return;
    }

    try {
      const userData = JSON.parse(user);
      setUsuario(userData);
      console.log('👤 Usuário logado:', userData);
      
      if (!userData.id) {
        console.error('❌ Usuário sem ID:', userData);
        router.push('/login');
        return;
      }

      carregarConsultas(userData.id);
    } catch (error) {
      console.error('❌ Erro ao ler dados do usuário:', error);
      router.push('/login');
    }
  }, []);

  const carregarConsultas = async (pacienteId: number) => {
    try {
      setLoading(true);
      console.log('🔄 Carregando consultas do paciente ID:', pacienteId);
      
      const response = await fetch(`/api/paciente/consultas?paciente_id=${pacienteId}`);
      
      console.log('📡 Status da resposta:', response.status);
      
      if (!response.ok) {
        console.error('❌ Erro na resposta da API:', response.status);
        setConsultas([]);
        return;
      }

      const data = await response.json();
      console.log('📋 Dados recebidos da API:', data);
      console.log('📋 Tipo dos dados:', typeof data);
      console.log('📋 É array?', Array.isArray(data));
      
      // CORREÇÃO: Verifica se os dados vieram como array ou objeto
      let consultasArray: Consulta[] = [];
      
      if (Array.isArray(data)) {
        // Se veio como array diretamente
        consultasArray = data;
        console.log('✅ Dados são um array com', data.length, 'itens');
      } else if (data && typeof data === 'object') {
        // Se veio como objeto
        console.log('📋 Dados são um objeto com chaves:', Object.keys(data));
        
        // Verifica se tem a propriedade 'data' que é um array
        if (data.data && Array.isArray(data.data)) {
          consultasArray = data.data;
          console.log('✅ Encontrado data.data com', data.data.length, 'itens');
        } 
        // Verifica se tem a propriedade 'rows'
        else if (data.rows && Array.isArray(data.rows)) {
          consultasArray = data.rows;
          console.log('✅ Encontrado data.rows com', data.rows.length, 'itens');
        }
        // Verifica se tem a propriedade 'consultas'
        else if (data.consultas && Array.isArray(data.consultas)) {
          consultasArray = data.consultas;
          console.log('✅ Encontrado data.consultas com', data.consultas.length, 'itens');
        }
        // Se for um objeto com índices numéricos (array-like)
        else {
          const values = Object.values(data);
          const possibleArray = values.find(v => Array.isArray(v));
          if (possibleArray) {
            consultasArray = possibleArray;
            console.log('✅ Encontrado array dentro do objeto com', possibleArray.length, 'itens');
          } else {
            // Tenta converter para array se for um objeto com propriedades
            const keys = Object.keys(data);
            if (keys.length > 0 && !isNaN(Number(keys[0]))) {
              consultasArray = Object.values(data) as Consulta[];
              console.log('✅ Convertido objeto para array com', consultasArray.length, 'itens');
            }
          }
        }
      }
      
      console.log('📊 Consultas finais:', consultasArray);
      setConsultas(consultasArray);
      
    } catch (error) {
      console.error('❌ Erro ao carregar consultas:', error);
      setConsultas([]);
    } finally {
      setLoading(false);
    }
  };

  const cancelarConsulta = async (id: number) => {
    if (!confirm('Tem certeza que deseja cancelar esta consulta?')) return;

    try {
      const response = await fetch(`/api/paciente/consultas/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        alert('✅ Consulta cancelada com sucesso!');
        if (usuario?.id) {
          carregarConsultas(usuario.id);
        }
      } else {
        const errorData = await response.json();
        alert(errorData.message || '❌ Erro ao cancelar consulta');
      }
    } catch (error) {
      console.error('❌ Erro ao cancelar consulta:', error);
      alert('Erro ao conectar ao servidor.');
    }
  };

  const consultasFiltradas = consultas.filter(consulta => {
    if (filtro === 'TODAS') return true;
    return consulta.status === filtro;
  });

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'AGENDADA': 'bg-yellow-100 text-yellow-700',
      'CONFIRMADA': 'bg-green-100 text-green-700',
      'EM_ANDAMENTO': 'bg-blue-100 text-blue-700',
      'REALIZADA': 'bg-gray-100 text-gray-700',
      'CANCELADA': 'bg-red-100 text-red-700',
      'FALTOU': 'bg-red-100 text-red-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'AGENDADA': 'Agendada',
      'CONFIRMADA': 'Confirmada',
      'EM_ANDAMENTO': 'Em Andamento',
      'REALIZADA': 'Realizada',
      'CANCELADA': 'Cancelada',
      'FALTOU': 'Faltou'
    };
    return labels[status] || status;
  };

  const formatarData = (data: string) => {
    if (!data) return 'Data não informada';
    try {
      const partes = data.split('-');
      if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
      }
      return data;
    } catch {
      return data;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando suas consultas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Minhas Consultas
            </h1>
            <p className="text-gray-400">
              {usuario ? `Olá, ${usuario.nome || 'Paciente'}` : 'Acompanhe suas consultas'}
              {consultas.length > 0 && ` • ${consultas.length} consulta(s)`}
            </p>
          </div>
          <Link
            href="/paciente/agendar"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nova Consulta
          </Link>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-2 mb-6">
          {['TODAS', 'AGENDADA', 'CONFIRMADA', 'EM_ANDAMENTO', 'REALIZADA', 'CANCELADA'].map((status) => (
            <button
              key={status}
              onClick={() => setFiltro(status)}
              className={`px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                filtro === status
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-200'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {status === 'TODAS' ? 'Todas' : getStatusLabel(status)}
              {status !== 'TODAS' && (
                <span className="ml-1 text-xs opacity-70">
                  ({consultas.filter(c => c.status === status).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Lista de consultas */}
        <div className="space-y-4">
          {consultasFiltradas.length > 0 ? (
            consultasFiltradas.map((consulta) => (
              <div key={consulta.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all group">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="font-bold text-gray-800 text-lg">{consulta.medico || 'Médico'}</h3>
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(consulta.status)}`}>
                        {getStatusLabel(consulta.status)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      {consulta.especialidade || 'Especialidade não informada'}
                    </p>
                    {consulta.motivo && (
                      <p className="text-sm text-gray-600 mt-2 flex items-start gap-1">
                        <span className="text-gray-400">📝</span>
                        {consulta.motivo}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-400">
                      <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {formatarData(consulta.data)}
                      </span>
                      <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {consulta.hora || 'Horário não informado'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full md:w-auto">
                    <Link
                      href={`/paciente/consultas/${consulta.id}`}
                      className="flex-1 md:flex-none px-4 py-2 text-blue-600 border border-blue-600 rounded-xl font-medium hover:bg-blue-50 transition-all text-sm text-center"
                    >
                      Ver Detalhes
                    </Link>
                    {consulta.status !== 'REALIZADA' && consulta.status !== 'CANCELADA' && (
                      <button
                        onClick={() => cancelarConsulta(consulta.id)}
                        className="flex-1 md:flex-none px-4 py-2 text-red-600 border border-red-600 rounded-xl font-medium hover:bg-red-50 transition-all text-sm text-center"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
              <div className="text-6xl mb-4">📋</div>
              <p className="text-gray-400 text-lg">
                {filtro !== 'TODAS' 
                  ? `Nenhuma consulta ${getStatusLabel(filtro).toLowerCase()}`
                  : 'Nenhuma consulta encontrada'}
              </p>
              <p className="text-sm text-gray-300 mt-1">
                {filtro !== 'TODAS' 
                  ? 'Tente alterar o filtro para ver outras consultas'
                  : 'Agende sua primeira consulta'}
              </p>
              <Link href="/paciente/agendar" className="text-blue-600 font-medium hover:underline mt-4 inline-block">
                {filtro !== 'TODAS' ? 'Ver todas as consultas' : 'Agendar sua primeira consulta →'}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}