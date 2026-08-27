'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';

// Importar o mapa dinamicamente (evita erro de SSR)
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);

// Importar CSS do Leaflet
import 'leaflet/dist/leaflet.css';

// Importar ícones do Leaflet
import L from 'leaflet';

// Corrigir ícones do Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface AdminData {
  nome: string;
  role: string;
  token?: string;
  email?: string;
  id?: number;
}

interface Paciente {
  id: number;
  nome_completo: string;
  email: string;
  telefone: string;
  cpf: string;
  endereco: string;
  cidade: string;
  estado: string;
  cep: string;
  data_cadastro: string;
  ativo: boolean;
  latitude?: number;
  longitude?: number;
}

interface Consulta {
  id: number;
  paciente: string;
  medico: string;
  especialidade: string;
  data: string;
  hora: string;
  status: string;
}

interface Medico {
  id: number;
  nome_completo: string;
  especialidade: string;
  crm: string;
  pacientes: number;
}

interface Estatisticas {
  totalPacientes: number;
  totalMedicos: number;
  totalConsultas: number;
  consultasHoje: number;
  consultasRealizadas: number;
  pacientesAtivos: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Dados do banco
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [estatisticas, setEstatisticas] = useState<Estatisticas>({
    totalPacientes: 0,
    totalMedicos: 0,
    totalConsultas: 0,
    consultasHoje: 0,
    consultasRealizadas: 0,
    pacientesAtivos: 0
  });
  const [pacienteSelecionado, setPacienteSelecionado] = useState<Paciente | null>(null);
  const [showMapModal, setShowMapModal] = useState(false);

  useEffect(() => {
    const adminToken = sessionStorage.getItem('adminToken');
    
    if (!adminToken) {
      router.push('/login');
      return;
    }

    try {
      const data = JSON.parse(adminToken);
      setAdminData(data);
      carregarDados();
    } catch (error) {
      console.error('Erro ao carregar dados do admin:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const carregarDados = async () => {
    try {
      // Carregar estatísticas
      const statsRes = await fetch('/api/admin/stats');
      const statsData = await statsRes.json();
      setEstatisticas(statsData);

      // Carregar pacientes
      const pacientesRes = await fetch('/api/admin/pacientes');
      const pacientesData = await pacientesRes.json();
      setPacientes(pacientesData);

      // Carregar consultas
      const consultasRes = await fetch('/api/admin/consultas');
      const consultasData = await consultasRes.json();
      setConsultas(consultasData);

      // Carregar médicos
      const medicosRes = await fetch('/api/admin/medicos');
      const medicosData = await medicosRes.json();
      setMedicos(medicosData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('adminToken');
    router.push('/login');
  };

  const abrirMapa = (paciente: Paciente) => {
    // Simular geolocalização baseada no endereço
    // Em produção, você usaria uma API de geocodificação (Google Maps, OpenStreetMap, etc.)
    const pacienteComCoordenadas = {
      ...paciente,
      latitude: -23.5505 + (Math.random() - 0.5) * 0.1,
      longitude: -46.6333 + (Math.random() - 0.5) * 0.1
    };
    setPacienteSelecionado(pacienteComCoordenadas);
    setShowMapModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando painel...</p>
        </div>
      </div>
    );
  }

  if (!adminData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <span className="text-white text-xl">🏥</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800">
                  Painel <span className="text-blue-600">Administrativo</span>
                </h1>
                <p className="text-xs text-gray-400">Clínica Saúde+</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 border-l pl-4">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-gray-800">
                    {adminData.nome || 'Administrador'}
                  </p>
                  <p className="text-xs text-gray-400">Administrador</p>
                </div>
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                  {adminData.nome?.charAt(0).toUpperCase() || 'A'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* CONTEUDO */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* SIDEBAR */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sticky top-24">
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'dashboard'
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span>📊</span> Dashboard
                </button>
                <button
                  onClick={() => setActiveTab('pacientes')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'pacientes'
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span>👥</span> Pacientes
                </button>
                <button
                  onClick={() => setActiveTab('consultas')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'consultas'
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span>📅</span> Consultas
                </button>
                <button
                  onClick={() => setActiveTab('medicos')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'medicos'
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span>👨‍⚕️</span> Médicos
                </button>
                <button
                  onClick={() => setActiveTab('mapa')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'mapa'
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span>🗺️</span> Mapa de Pacientes
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-red-600 hover:bg-red-50 transition-all mt-4 border-t border-gray-100 pt-4"
                >
                  <span>🚪</span> Sair
                </button>
              </div>
            </div>
          </div>

          {/* CONTEÚDO PRINCIPAL */}
          <div className="flex-1 min-w-0">
            {/* DASHBOARD */}
            {activeTab === 'dashboard' && (
              <>
                <div className="bg-blue-600 rounded-2xl p-6 md:p-8 mb-8 text-white">
                  <div className="flex flex-col md:flex-row justify-between items-center">
                    <div>
                      <h2 className="text-2xl font-bold mb-2">
                        👋 Bem-vindo, {adminData.nome?.split(' ')[0] || 'Administrador'}!
                      </h2>
                      <p className="text-blue-100">
                        Gerencie sua clínica com eficiência e cuidado.
                      </p>
                    </div>
                    <div className="flex gap-3 mt-4 md:mt-0">
                      <button className="bg-white/20 px-6 py-2.5 rounded-xl font-semibold hover:bg-white/30 transition-all">
                        📥 Relatório
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xl">
                        👥
                      </div>
                      <span className="text-sm font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-lg">
                        +{Math.round(estatisticas.pacientesAtivos / (estatisticas.totalPacientes || 1) * 100)}%
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800">{estatisticas.totalPacientes}</h3>
                    <p className="text-sm text-gray-400">Pacientes</p>
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center text-white text-xl">
                        📅
                      </div>
                      <span className="text-sm font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-lg">
                        Hoje
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800">{estatisticas.consultasHoje}</h3>
                    <p className="text-sm text-gray-400">Consultas Hoje</p>
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center text-white text-xl">
                        ✅
                      </div>
                      <span className="text-sm font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-lg">
                        Realizadas
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800">{estatisticas.consultasRealizadas}</h3>
                    <p className="text-sm text-gray-400">Consultas Realizadas</p>
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center text-white text-xl">
                        👨‍⚕️
                      </div>
                      <span className="text-sm font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-lg">
                        Ativos
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800">{estatisticas.totalMedicos}</h3>
                    <p className="text-sm text-gray-400">Médicos</p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
                  <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-gray-800">📅 Consultas de Hoje</h3>
                      <p className="text-sm text-gray-400">Agendamentos do dia</p>
                    </div>
                    <button className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
                      Ver todas →
                    </button>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {consultas.slice(0, 5).map((consulta, index) => (
                      <div key={index} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-600">
                            {consulta.paciente?.charAt(0) || 'P'}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{consulta.paciente}</p>
                            <p className="text-sm text-gray-400">{consulta.medico}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-medium text-gray-600">{consulta.hora}</span>
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            consulta.status === 'CONFIRMADA' ? 'bg-green-100 text-green-700' :
                            consulta.status === 'EM_ANDAMENTO' ? 'bg-blue-100 text-blue-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {consulta.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* PACIENTES */}
            {activeTab === 'pacientes' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-gray-800">👥 Pacientes</h3>
                    <p className="text-sm text-gray-400">Lista de todos os pacientes</p>
                  </div>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-blue-700 transition-all">
                    ➕ Novo Paciente
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Paciente</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Contato</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Endereço</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {pacientes.map((paciente) => (
                        <tr key={paciente.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm">
                                {paciente.nome_completo?.charAt(0) || 'P'}
                              </div>
                              <span className="font-medium text-gray-800">{paciente.nome_completo}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            <p>{paciente.email}</p>
                            <p className="text-xs text-gray-400">{paciente.telefone}</p>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {paciente.endereco ? (
                              <span className="flex items-center gap-1">
                                {paciente.endereco}, {paciente.cidade} - {paciente.estado}
                                {paciente.cep && <span className="text-xs text-gray-400">CEP: {paciente.cep}</span>}
                              </span>
                            ) : (
                              <span className="text-gray-400">Sem endereço</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                              paciente.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {paciente.ativo ? 'Ativo' : 'Inativo'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              {paciente.endereco && (
                                <button
                                  onClick={() => abrirMapa(paciente)}
                                  className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                  title="Ver no mapa"
                                >
                                  🗺️
                                </button>
                              )}
                              <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                                ✏️
                              </button>
                              <button className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Excluir">
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* MAPA DE PACIENTES */}
            {activeTab === 'mapa' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-800">🗺️ Localização dos Pacientes</h3>
                  <p className="text-sm text-gray-400">Visualize onde seus pacientes estão localizados</p>
                </div>
                <div className="p-4">
                  <div className="h-[500px] w-full rounded-xl overflow-hidden">
                    <MapContainer
                      center={[-23.5505, -46.6333]}
                      zoom={10}
                      style={{ height: '100%', width: '100%' }}
                    >
                      <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      />
                      {pacientes.filter(p => p.endereco).map((paciente) => {
                        // Gerar coordenadas baseadas no endereço (simulação)
                        const lat = -23.5505 + (Math.random() - 0.5) * 0.2;
                        const lng = -46.6333 + (Math.random() - 0.5) * 0.2;
                        return (
                          <Marker key={paciente.id} position={[lat, lng]}>
                            <Popup>
                              <div className="text-sm">
                                <p className="font-bold">{paciente.nome_completo}</p>
                                <p className="text-gray-600">{paciente.endereco}</p>
                                <p className="text-gray-600">{paciente.cidade} - {paciente.estado}</p>
                                <Link
                                  href={`/admin/pacientes/${paciente.id}`}
                                  className="text-blue-600 hover:underline text-xs"
                                >
                                  Ver detalhes →
                                </Link>
                              </div>
                            </Popup>
                          </Marker>
                        );
                      })}
                    </MapContainer>
                  </div>
                  <div className="mt-4 text-sm text-gray-500">
                    <p>📍 {pacientes.filter(p => p.endereco).length} pacientes com endereço cadastrado</p>
                    <p className="text-xs text-gray-400">Clique nos marcadores para ver os detalhes do paciente</p>
                  </div>
                </div>
              </div>
            )}

            {/* CONSULTAS */}
            {activeTab === 'consultas' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-gray-800">📅 Consultas</h3>
                    <p className="text-sm text-gray-400">Todas as consultas</p>
                  </div>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-blue-700 transition-all">
                    ➕ Nova Consulta
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Paciente</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Médico</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Especialidade</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Data/Hora</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {consultas.map((consulta) => (
                        <tr key={consulta.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 font-medium text-gray-800">{consulta.paciente}</td>
                          <td className="px-6 py-4 text-gray-600">{consulta.medico}</td>
                          <td className="px-6 py-4 text-gray-600">{consulta.especialidade}</td>
                          <td className="px-6 py-4 text-gray-600">
                            {consulta.data} <span className="text-xs text-gray-400">{consulta.hora}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                              consulta.status === 'CONFIRMADA' ? 'bg-green-100 text-green-700' :
                              consulta.status === 'EM_ANDAMENTO' ? 'bg-blue-100 text-blue-700' :
                              consulta.status === 'REALIZADA' ? 'bg-gray-100 text-gray-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {consulta.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* MÉDICOS */}
            {activeTab === 'medicos' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-gray-800">👨‍⚕️ Médicos</h3>
                    <p className="text-sm text-gray-400">Equipe médica</p>
                  </div>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-blue-700 transition-all">
                    ➕ Novo Médico
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                  {medicos.map((medico) => (
                    <div key={medico.id} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg">
                          {medico.nome_completo?.charAt(0) || 'M'}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-800">{medico.nome_completo}</h4>
                          <p className="text-sm text-gray-400">{medico.especialidade}</p>
                          <p className="text-xs text-gray-400">CRM: {medico.crm}</p>
                        </div>
                      </div>
                      <div className="mt-3 text-sm text-gray-600">
                        👤 {medico.pacientes || 0} pacientes
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL DO MAPA */}
      {showMapModal && pacienteSelecionado && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">
                📍 Localização: {pacienteSelecionado.nome_completo}
              </h3>
              <button onClick={() => setShowMapModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ✕
              </button>
            </div>
            <div className="h-[400px] w-full rounded-xl overflow-hidden">
              <MapContainer
                center={[pacienteSelecionado.latitude || -23.5505, pacienteSelecionado.longitude || -46.6333]}
                zoom={15}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <Marker position={[pacienteSelecionado.latitude || -23.5505, pacienteSelecionado.longitude || -46.6333]}>
                  <Popup>
                    <div className="text-sm">
                      <p className="font-bold">{pacienteSelecionado.nome_completo}</p>
                      <p className="text-gray-600">{pacienteSelecionado.endereco}</p>
                      <p className="text-gray-600">{pacienteSelecionado.cidade} - {pacienteSelecionado.estado}</p>
                    </div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
            <div className="mt-4 text-sm text-gray-600">
              <p><span className="font-semibold">Endereço:</span> {pacienteSelecionado.endereco}</p>
              <p><span className="font-semibold">Cidade:</span> {pacienteSelecionado.cidade} - {pacienteSelecionado.estado}</p>
              <p><span className="font-semibold">CEP:</span> {pacienteSelecionado.cep || 'Não informado'}</p>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-gray-200 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center text-sm text-gray-400">
          <p>© 2024 Clínica Saúde+ - Painel Administrativo</p>
          <div className="flex gap-4 mt-2 sm:mt-0">
            <button className="hover:text-gray-600 transition-colors">Suporte</button>
            <button className="hover:text-gray-600 transition-colors">Documentação</button>
          </div>
        </div>
      </footer>
    </div>
  );
}