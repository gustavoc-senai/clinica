'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';

// Importar CSS do Leaflet
import 'leaflet/dist/leaflet.css';

// Importar o mapa dinamicamente
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { 
    ssr: false,
    loading: () => (
      <div className="h-[500px] w-full bg-gray-100 rounded-xl flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-400">Carregando mapa...</p>
        </div>
      </div>
    )
  }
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
  numero: string;
  complemento: string;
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
  paciente_id: number;
  medico: string;
  medico_id: number;
  especialidade: string;
  especialidade_id: number;
  data: string;
  hora: string;
  status: string;
  motivo: string;
}

interface Medico {
  id: number;
  nome_completo: string;
  especialidade: string;
  especialidade_id: number;
  crm: string;
  telefone: string;
  email: string;
  biografia: string;
  pacientes: number;
  ativo: boolean;
}

interface Especialidade {
  id: number;
  nome: string;
}

interface Estatisticas {
  totalPacientes: number;
  totalMedicos: number;
  totalConsultas: number;
  consultasHoje: number;
  consultasRealizadas: number;
  pacientesAtivos: number;
  consultasAgendadas: number;
}

export default function AdminPainel() {
  const router = useRouter();
  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  
  // Dados do banco
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [consultasHoje, setConsultasHoje] = useState<Consulta[]>([]);
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [especialidades, setEspecialidades] = useState<Especialidade[]>([]);
  const [estatisticas, setEstatisticas] = useState<Estatisticas>({
    totalPacientes: 0,
    totalMedicos: 0,
    totalConsultas: 0,
    consultasHoje: 0,
    consultasRealizadas: 0,
    pacientesAtivos: 0,
    consultasAgendadas: 0
  });
  const [pacienteSelecionado, setPacienteSelecionado] = useState<Paciente | null>(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [buscaPaciente, setBuscaPaciente] = useState('');
  const [buscaMedico, setBuscaMedico] = useState('');
  const [buscaConsulta, setBuscaConsulta] = useState('');

  // Modals
  const [showPacienteModal, setShowPacienteModal] = useState(false);
  const [showMedicoModal, setShowMedicoModal] = useState(false);
  const [showConsultaModal, setShowConsultaModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Formulários - Paciente
  const [pacienteForm, setPacienteForm] = useState({
    nome: '',
    email: '',
    telefone: '',
    cpf: '',
    endereco: '',
    numero: '',
    complemento: '',
    cidade: '',
    estado: '',
    cep: ''
  });

  // Formulários - Médico
  const [medicoForm, setMedicoForm] = useState({
    nome: '',
    crm: '',
    especialidade_id: '',
    telefone: '',
    email: '',
    biografia: '',
    ativo: true
  });

  // Formulários - Consulta
  const [consultaForm, setConsultaForm] = useState({
    paciente_id: '',
    medico_id: '',
    especialidade_id: '',
    data: '',
    hora: '',
    status: 'AGENDADA',
    motivo: ''
  });

  useEffect(() => {
    setIsMounted(true);
    if (typeof window !== 'undefined') {
      import('leaflet').then((L) => {
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        });
      }).catch(err => console.error('Erro ao carregar Leaflet:', err));
    }
  }, []);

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
      setCarregandoDados(true);

      const [statsRes, pacientesRes, consultasHojeRes, consultasRes, medicosRes, especialidadesRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/pacientes'),
        fetch('/api/admin/consultas/hoje'),
        fetch('/api/admin/consultas'),
        fetch('/api/admin/medicos'),
        fetch('/api/especialidades')
      ]);

      const statsData = await statsRes.json();
      const pacientesData = await pacientesRes.json();
      const consultasHojeData = await consultasHojeRes.json();
      const consultasData = await consultasRes.json();
      const medicosData = await medicosRes.json();
      const especialidadesData = await especialidadesRes.json();

      setEstatisticas(statsData);
      setPacientes(Array.isArray(pacientesData) ? pacientesData : []);
      setConsultasHoje(Array.isArray(consultasHojeData) ? consultasHojeData : []);
      setConsultas(Array.isArray(consultasData) ? consultasData : []);
      setMedicos(Array.isArray(medicosData) ? medicosData : []);
      setEspecialidades(Array.isArray(especialidadesData) ? especialidadesData : []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setCarregandoDados(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('adminToken');
    router.push('/login');
  };

  // =============================================
  // BUSCA DE CEP - VIA CEP
  // =============================================

  const buscarCep = async (cep: string) => {
    const cepLimpo = cep.replace(/\D/g, '');
    
    if (cepLimpo.length !== 8) {
      alert('CEP inválido! Digite 8 dígitos.');
      return;
    }

    try {
      setModalLoading(true);
      const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const data = await response.json();

      if (data.erro) {
        alert('CEP não encontrado! Verifique o número digitado.');
        return;
      }

      setPacienteForm(prev => ({
        ...prev,
        endereco: data.logradouro || '',
        cidade: data.localidade || '',
        estado: data.uf || '',
        cep: cepLimpo
      }));

      alert('Endereço encontrado! Preencha o número da residência.');

    } catch (error) {
      console.error('Erro ao buscar CEP:', error);
      alert('Erro ao buscar CEP. Tente novamente.');
    } finally {
      setModalLoading(false);
    }
  };

  const formatarCep = (value: string) => {
    const cepLimpo = value.replace(/\D/g, '');
    if (cepLimpo.length <= 5) return cepLimpo;
    return `${cepLimpo.slice(0, 5)}-${cepLimpo.slice(5, 8)}`;
  };

  const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const cepFormatado = formatarCep(value);
    
    setPacienteForm(prev => ({
      ...prev,
      cep: cepFormatado
    }));

    const cepLimpo = value.replace(/\D/g, '');
    if (cepLimpo.length === 8) {
      buscarCep(cepLimpo);
    }
  };

  // =============================================
  // PACIENTE - CRUD COMPLETO
  // =============================================
  const handlePacienteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPacienteForm({
      ...pacienteForm,
      [e.target.name]: e.target.value
    });
  };

  const handlePacienteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);

    try {
      const url = modalMode === 'create' 
        ? '/api/admin/pacientes' 
        : `/api/admin/pacientes`;
      
      const method = modalMode === 'create' ? 'POST' : 'PUT';
      const body = modalMode === 'create' 
        ? JSON.stringify(pacienteForm)
        : JSON.stringify({ id: selectedId, ...pacienteForm });

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body,
      });

      if (response.ok) {
        alert(modalMode === 'create' ? 'Paciente cadastrado com sucesso!' : 'Paciente atualizado com sucesso!');
        setShowPacienteModal(false);
        setPacienteForm({
          nome: '',
          email: '',
          telefone: '',
          cpf: '',
          endereco: '',
          numero: '',
          complemento: '',
          cidade: '',
          estado: '',
          cep: ''
        });
        carregarDados();
      } else {
        const data = await response.json();
        alert(data.message || 'Erro ao salvar paciente');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleEditPaciente = (paciente: Paciente) => {
    setModalMode('edit');
    setSelectedId(paciente.id);
    setPacienteForm({
      nome: paciente.nome_completo || '',
      email: paciente.email || '',
      telefone: paciente.telefone || '',
      cpf: paciente.cpf || '',
      endereco: paciente.endereco || '',
      numero: paciente.numero || '',
      complemento: paciente.complemento || '',
      cidade: paciente.cidade || '',
      estado: paciente.estado || '',
      cep: paciente.cep || ''
    });
    setShowPacienteModal(true);
  };

  const handleDeletePaciente = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este paciente?')) return;

    try {
      const response = await fetch(`/api/admin/pacientes?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('Paciente removido com sucesso!');
        carregarDados();
      } else {
        const data = await response.json();
        alert(data.message || 'Erro ao remover paciente');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    }
  };

  // =============================================
  // MÉDICO - CRUD COMPLETO COM EDIÇÃO MELHORADA
  // =============================================
  const handleMedicoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.type === 'checkbox' 
      ? (e.target as HTMLInputElement).checked 
      : e.target.value;
    
    setMedicoForm({
      ...medicoForm,
      [e.target.name]: value
    });
  };

  const handleMedicoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);

    try {
      const url = modalMode === 'create' 
        ? '/api/admin/medicos' 
        : `/api/admin/medicos`;
      
      const method = modalMode === 'create' ? 'POST' : 'PUT';
      const body = modalMode === 'create' 
        ? JSON.stringify(medicoForm)
        : JSON.stringify({ id: selectedId, ...medicoForm });

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body,
      });

      if (response.ok) {
        alert(modalMode === 'create' ? 'Médico cadastrado com sucesso!' : 'Médico atualizado com sucesso!');
        setShowMedicoModal(false);
        setMedicoForm({
          nome: '',
          crm: '',
          especialidade_id: '',
          telefone: '',
          email: '',
          biografia: '',
          ativo: true
        });
        carregarDados();
      } else {
        const data = await response.json();
        alert(data.message || 'Erro ao salvar médico');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleEditMedico = (medico: Medico) => {
    setModalMode('edit');
    setSelectedId(medico.id);
    setMedicoForm({
      nome: medico.nome_completo || '',
      crm: medico.crm || '',
      especialidade_id: String(medico.especialidade_id || ''),
      telefone: medico.telefone || '',
      email: medico.email || '',
      biografia: medico.biografia || '',
      ativo: medico.ativo !== undefined ? medico.ativo : true
    });
    setShowMedicoModal(true);
  };

  const handleDeleteMedico = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este médico?')) return;

    try {
      const response = await fetch(`/api/admin/medicos?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('Médico removido com sucesso!');
        carregarDados();
      } else {
        const data = await response.json();
        alert(data.message || 'Erro ao remover médico');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    }
  };

  // =============================================
  // CONSULTA - CRUD COMPLETO
  // =============================================
  const handleConsultaChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setConsultaForm({
      ...consultaForm,
      [e.target.name]: e.target.value
    });
  };

  const handleConsultaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);

    try {
      const url = modalMode === 'create' 
        ? '/api/admin/consultas' 
        : `/api/admin/consultas`;
      
      const method = modalMode === 'create' ? 'POST' : 'PUT';
      const body = modalMode === 'create' 
        ? JSON.stringify(consultaForm)
        : JSON.stringify({ id: selectedId, ...consultaForm });

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body,
      });

      if (response.ok) {
        alert(modalMode === 'create' ? 'Consulta cadastrada com sucesso!' : 'Consulta atualizada com sucesso!');
        setShowConsultaModal(false);
        setConsultaForm({
          paciente_id: '',
          medico_id: '',
          especialidade_id: '',
          data: '',
          hora: '',
          status: 'AGENDADA',
          motivo: ''
        });
        carregarDados();
      } else {
        const data = await response.json();
        alert(data.message || 'Erro ao salvar consulta');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleEditConsulta = (consulta: Consulta) => {
    setModalMode('edit');
    setSelectedId(consulta.id);
    setConsultaForm({
      paciente_id: String(consulta.paciente_id || ''),
      medico_id: String(consulta.medico_id || ''),
      especialidade_id: String(consulta.especialidade_id || ''),
      data: consulta.data || '',
      hora: consulta.hora || '',
      status: consulta.status || 'AGENDADA',
      motivo: consulta.motivo || ''
    });
    setShowConsultaModal(true);
  };

  const handleDeleteConsulta = async (id: number) => {
    if (!confirm('Tem certeza que deseja cancelar esta consulta?')) return;

    try {
      const response = await fetch(`/api/admin/consultas?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('Consulta cancelada com sucesso!');
        carregarDados();
      } else {
        const data = await response.json();
        alert(data.message || 'Erro ao cancelar consulta');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar ao servidor.');
    }
  };

  const getStatusColor = (status: string) => {
    const cores = {
      'AGENDADA': 'bg-yellow-100 text-yellow-700',
      'CONFIRMADA': 'bg-green-100 text-green-700',
      'EM_ANDAMENTO': 'bg-blue-100 text-blue-700',
      'REALIZADA': 'bg-gray-100 text-gray-700',
      'CANCELADA': 'bg-red-100 text-red-700',
      'FALTOU': 'bg-red-100 text-red-700'
    };
    return cores[status as keyof typeof cores] || 'bg-gray-100 text-gray-700';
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

  const abrirMapa = (paciente: Paciente) => {
    if (!paciente.endereco) {
      alert('Este paciente não tem endereço cadastrado.');
      return;
    }
    setPacienteSelecionado({
      ...paciente,
      latitude: -23.5505 + (Math.random() - 0.5) * 0.1,
      longitude: -46.6333 + (Math.random() - 0.5) * 0.1
    });
    setShowMapModal(true);
  };

  const pacientesFiltrados = pacientes.filter(p => 
    p.nome_completo?.toLowerCase().includes(buscaPaciente.toLowerCase()) ||
    p.email?.toLowerCase().includes(buscaPaciente.toLowerCase()) ||
    p.cidade?.toLowerCase().includes(buscaPaciente.toLowerCase())
  );

  const medicosFiltrados = medicos.filter(m =>
    m.nome_completo?.toLowerCase().includes(buscaMedico.toLowerCase()) ||
    m.especialidade?.toLowerCase().includes(buscaMedico.toLowerCase()) ||
    m.crm?.toLowerCase().includes(buscaMedico.toLowerCase())
  );

  const consultasFiltradas = consultas.filter(c =>
    c.paciente?.toLowerCase().includes(buscaConsulta.toLowerCase()) ||
    c.medico?.toLowerCase().includes(buscaConsulta.toLowerCase()) ||
    c.especialidade?.toLowerCase().includes(buscaConsulta.toLowerCase())
  );

  if (loading || carregandoDados) {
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
      {/* HEADER COM LOGO */}
      <header className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 shadow-lg">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              {/* LOGO DA CLÍNICA */}
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center p-2 shadow-lg">
                <Image
                  src="/logo_clinica.png"
                  alt="Logo da Clínica"
                  width={48}
                  height={48}
                  className="object-contain"
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Painel <span className="text-cyan-300">Administrativo</span>
                </h1>
                <p className="text-sm text-blue-200">Clinix Flow • Gestão completa</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-2xl border border-white/10">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {adminData.nome?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold text-white">
                    {adminData.nome || 'Administrador'}
                  </p>
                  <p className="text-xs text-blue-200">Administrador</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="bg-white/10 backdrop-blur-sm text-white px-4 py-2 rounded-xl font-medium hover:bg-white/20 transition-all border border-white/20 text-sm"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* CONTEUDO */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* SIDEBAR */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-4 sticky top-24">
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'dashboard'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Dashboard
                </button>
                <button
                  onClick={() => setActiveTab('pacientes')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'pacientes'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Pacientes 
                  <span className="ml-auto text-xs bg-gray-200 px-2 py-0.5 rounded-full">{pacientes.length}</span>
                </button>
                <button
                  onClick={() => setActiveTab('consultas')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'consultas'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Consultas
                  <span className="ml-auto text-xs bg-gray-200 px-2 py-0.5 rounded-full">{consultas.length}</span>
                </button>
                <button
                  onClick={() => setActiveTab('medicos')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'medicos'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Médicos
                  <span className="ml-auto text-xs bg-gray-200 px-2 py-0.5 rounded-full">{medicos.length}</span>
                </button>
                <button
                  onClick={() => setActiveTab('mapa')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'mapa'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  Mapa
                </button>
                <div className="border-t border-gray-200 mt-4 pt-4">
                  <Link
                    href="/"
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-gray-600 hover:bg-gray-50 transition-all"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    Voltar ao Site
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* CONTEÚDO PRINCIPAL */}
          <div className="flex-1 min-w-0">
            {/* DASHBOARD */}
            {activeTab === 'dashboard' && (
              <>
                <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 md:p-8 mb-8 text-white relative overflow-hidden">
                  <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10"></div>
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
                  <div className="relative z-10">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                      <div>
                        <h2 className="text-3xl font-bold mb-2">
                          Bem-vindo, {adminData.nome?.split(' ')[0] || 'Administrador'}!
                        </h2>
                        <p className="text-blue-100">
                          Gerencie sua clínica com eficiência e cuidado.
                        </p>
                      </div>
                      <div className="flex gap-3 mt-4 md:mt-0">
                        <button 
                          onClick={() => setActiveTab('pacientes')}
                          className="bg-white/20 backdrop-blur-sm px-6 py-2.5 rounded-xl font-semibold hover:bg-white/30 transition-all border border-white/20"
                        >
                          Ver Pacientes
                        </button>
                        <button 
                          onClick={() => setActiveTab('consultas')}
                          className="bg-white text-blue-600 px-6 py-2.5 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                        >
                          Ver Consultas
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cards de estatísticas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-shadow border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-blue-200">
                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      </div>
                      <span className="text-sm font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        {estatisticas.pacientesAtivos}/{estatisticas.totalPacientes}
                      </span>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-800">{estatisticas.totalPacientes}</h3>
                    <p className="text-sm text-gray-400">Pacientes cadastrados</p>
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-shadow border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-green-600 to-green-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-green-200">
                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <span className="text-sm font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        {estatisticas.consultasHoje}
                      </span>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-800">{estatisticas.consultasHoje}</h3>
                    <p className="text-sm text-gray-400">Consultas hoje</p>
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-shadow border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-purple-200">
                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <span className="text-sm font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        {estatisticas.consultasRealizadas}
                      </span>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-800">{estatisticas.totalConsultas}</h3>
                    <p className="text-sm text-gray-400">Total de consultas</p>
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-shadow border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-orange-600 to-orange-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-orange-200">
                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <span className="text-sm font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        Ativos
                      </span>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-800">{estatisticas.totalMedicos}</h3>
                    <p className="text-sm text-gray-400">Médicos na equipe</p>
                  </div>
                </div>

                {/* Consultas de hoje */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-gray-50 to-white">
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Consultas de Hoje
                      </h3>
                      <p className="text-sm text-gray-400">Agendamentos do dia</p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('consultas')}
                      className="text-blue-600 hover:text-blue-700 text-sm font-semibold flex items-center gap-1"
                    >
                      Ver todas →
                    </button>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {consultasHoje.length > 0 ? (
                      consultasHoje.map((consulta) => (
                        <div key={consulta.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center font-bold text-blue-600 text-lg">
                              {consulta.paciente?.charAt(0) || 'P'}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800">{consulta.paciente}</p>
                              <p className="text-sm text-gray-400">
                                {consulta.medico} • {consulta.especialidade}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                              {consulta.hora}
                            </span>
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(consulta.status)}`}>
                              {getStatusLabel(consulta.status)}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="px-6 py-8 text-center text-gray-400">
                        Nenhuma consulta agendada para hoje
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* PACIENTES */}
            {activeTab === 'pacientes' && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-gray-50 to-white">
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Pacientes
                    </h3>
                    <p className="text-sm text-gray-400">{pacientes.length} pacientes cadastrados</p>
                  </div>
                  <div className="flex gap-3 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="Buscar paciente..."
                      value={buscaPaciente}
                      onChange={(e) => setBuscaPaciente(e.target.value)}
                      className="flex-1 sm:w-64 px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 transition-all text-sm text-gray-900"
                      style={{ color: '#1a1a1a' }}
                    />
                    <button 
                      onClick={() => {
                        setModalMode('create');
                        setPacienteForm({
                          nome: '',
                          email: '',
                          telefone: '',
                          cpf: '',
                          endereco: '',
                          numero: '',
                          complemento: '',
                          cidade: '',
                          estado: '',
                          cep: ''
                        });
                        setShowPacienteModal(true);
                      }}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-xl font-semibold hover:shadow-lg transition-all whitespace-nowrap"
                    >
                      + Novo Paciente
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Paciente</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Contato</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Cidade</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {pacientesFiltrados.map((paciente) => (
                        <tr key={paciente.id} className="hover:bg-blue-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-blue-200">
                                {paciente.nome_completo?.charAt(0) || 'P'}
                              </div>
                              <span className="font-medium text-gray-800">{paciente.nome_completo}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            <p className="font-medium">{paciente.email}</p>
                            <p className="text-xs text-gray-400">{paciente.telefone}</p>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {paciente.cidade || 'Não informado'}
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
                                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                  title="Ver no mapa"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                                  </svg>
                                </button>
                              )}
                              <button
                                onClick={() => handleEditPaciente(paciente)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Editar"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleDeletePaciente(paciente.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Excluir"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {pacientesFiltrados.length === 0 && (
                    <div className="px-6 py-8 text-center text-gray-400">
                      {buscaPaciente ? 'Nenhum paciente encontrado para esta busca' : 'Nenhum paciente cadastrado'}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* MÉDICOS */}
            {activeTab === 'medicos' && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-gray-50 to-white">
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Médicos
                    </h3>
                    <p className="text-sm text-gray-400">{medicos.length} médicos na equipe</p>
                  </div>
                  <div className="flex gap-3 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="Buscar médico..."
                      value={buscaMedico}
                      onChange={(e) => setBuscaMedico(e.target.value)}
                      className="flex-1 sm:w-64 px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 transition-all text-sm text-gray-900"
                      style={{ color: '#1a1a1a' }}
                    />
                    <button 
                      onClick={() => {
                        setModalMode('create');
                        setMedicoForm({
                          nome: '',
                          crm: '',
                          especialidade_id: '',
                          telefone: '',
                          email: '',
                          biografia: '',
                          ativo: true
                        });
                        setShowMedicoModal(true);
                      }}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-xl font-semibold hover:shadow-lg transition-all whitespace-nowrap"
                    >
                      + Novo Médico
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                  {medicosFiltrados.map((medico) => (
                    <div key={medico.id} className="border-2 border-gray-100 rounded-2xl p-4 hover:shadow-xl hover:border-blue-200 transition-all bg-white">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200">
                          {medico.nome_completo?.charAt(0) || 'M'}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800">{medico.nome_completo}</h4>
                          <p className="text-sm text-blue-600 font-medium">{medico.especialidade}</p>
                          <p className="text-xs text-gray-400">CRM: {medico.crm}</p>
                        </div>
                      </div>
                      <div className="mt-3 flex justify-between text-sm text-gray-600">
                        <span>{medico.pacientes || 0} pacientes</span>
                        <span>{medico.telefone}</span>
                      </div>
                      <div className="mt-3 flex justify-between items-center">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          medico.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {medico.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditMedico(medico)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteMedico(medico.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Excluir"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {medicosFiltrados.length === 0 && (
                  <div className="px-6 py-8 text-center text-gray-400">
                    {buscaMedico ? 'Nenhum médico encontrado para esta busca' : 'Nenhum médico cadastrado'}
                  </div>
                )}
              </div>
            )}

            {/* CONSULTAS */}
            {activeTab === 'consultas' && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-gray-50 to-white">
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Consultas
                    </h3>
                    <p className="text-sm text-gray-400">{consultas.length} consultas no total</p>
                  </div>
                  <div className="flex gap-3 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="Buscar consulta..."
                      value={buscaConsulta}
                      onChange={(e) => setBuscaConsulta(e.target.value)}
                      className="flex-1 sm:w-64 px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 transition-all text-sm text-gray-900"
                      style={{ color: '#1a1a1a' }}
                    />
                    <button 
                      onClick={() => {
                        setModalMode('create');
                        setConsultaForm({
                          paciente_id: '',
                          medico_id: '',
                          especialidade_id: '',
                          data: '',
                          hora: '',
                          status: 'AGENDADA',
                          motivo: ''
                        });
                        setShowConsultaModal(true);
                      }}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-xl font-semibold hover:shadow-lg transition-all whitespace-nowrap"
                    >
                      + Nova Consulta
                    </button>
                  </div>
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
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {consultasFiltradas.map((consulta) => (
                        <tr key={consulta.id} className="hover:bg-blue-50/50 transition-colors">
                          <td className="px-6 py-4 font-medium text-gray-800">{consulta.paciente}</td>
                          <td className="px-6 py-4 text-gray-600">{consulta.medico}</td>
                          <td className="px-6 py-4 text-gray-600">{consulta.especialidade}</td>
                          <td className="px-6 py-4 text-gray-600">
                            {consulta.data} <span className="text-xs text-gray-400">{consulta.hora}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(consulta.status)}`}>
                              {getStatusLabel(consulta.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditConsulta(consulta)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Editar"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleDeleteConsulta(consulta.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Cancelar"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {consultasFiltradas.length === 0 && (
                    <div className="px-6 py-8 text-center text-gray-400">
                      {buscaConsulta ? 'Nenhuma consulta encontrada para esta busca' : 'Nenhuma consulta cadastrada'}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* MAPA - CORRIGIDO */}
            {activeTab === 'mapa' && isMounted && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                  <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    Localização dos Pacientes
                  </h3>
                  <p className="text-sm text-gray-400">
                    {pacientes.filter(p => p.endereco).length} pacientes com endereço cadastrado
                  </p>
                </div>
                <div className="p-4">
                  <div 
                    className="relative overflow-hidden rounded-xl"
                    style={{ height: '500px', width: '100%', position: 'relative' }}
                  >
                    <MapContainer
                      key="mapa-principal"
                      center={[-23.5505, -46.6333]}
                      zoom={12}
                      style={{ 
                        height: '100%', 
                        width: '100%',
                        position: 'absolute',
                        top: 0,
                        left: 0
                      }}
                      className="z-0 rounded-xl"
                      zoomControl={true}
                      attributionControl={true}
                      scrollWheelZoom={true}
                      dragging={true}
                    >
                      <TileLayer
                        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, &copy; <a href="https://carto.com/">CARTO</a>'
                      />
                      
                      {pacientes.filter(p => p.endereco).map((paciente, index) => {
                        const lat = -23.5505 + (Math.random() - 0.5) * 0.2;
                        const lng = -46.6333 + (Math.random() - 0.5) * 0.2;
                        return (
                          <Marker 
                            key={paciente.id || index} 
                            position={[lat, lng]}
                            eventHandlers={{
                              click: () => {
                                setPacienteSelecionado({
                                  ...paciente,
                                  latitude: lat,
                                  longitude: lng
                                });
                                setShowMapModal(true);
                              }
                            }}
                          >
                            <Popup>
                              <div className="text-sm min-w-[200px]">
                                <div className="flex items-center gap-2 mb-2">
                                  <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xs">
                                    {paciente.nome_completo?.charAt(0) || 'P'}
                                  </div>
                                  <p className="font-bold text-gray-800">{paciente.nome_completo}</p>
                                </div>
                                <p className="text-gray-600 text-xs">
                                  <span className="font-semibold">Endereço:</span> {paciente.endereco}
                                </p>
                                <p className="text-gray-600 text-xs">
                                  <span className="font-semibold">Cidade:</span> {paciente.cidade} - {paciente.estado}
                                </p>
                                <button
                                  onClick={() => {
                                    setShowMapModal(false);
                                    setActiveTab('pacientes');
                                  }}
                                  className="mt-2 w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:shadow-lg transition-all"
                                >
                                  Ver detalhes →
                                </button>
                              </div>
                            </Popup>
                          </Marker>
                        );
                      })}
                    </MapContainer>
                  </div>
                  
                  <div className="mt-4 flex flex-wrap justify-between items-center gap-2 text-sm text-gray-500">
                    <div className="flex items-center gap-4">
                      <span>{pacientes.filter(p => p.endereco).length} pacientes com endereço</span>
                      <span className="w-px h-4 bg-gray-300"></span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 bg-red-500 rounded-full inline-block"></span>
                        Marcadores
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">Clique nos marcadores para mais informações</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== MODAL: NOVO/EDITAR PACIENTE ===== */}
      {showPacienteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {modalMode === 'create' ? 'Novo Paciente' : 'Editar Paciente'}
              </h2>
              <button onClick={() => setShowPacienteModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ✕
              </button>
            </div>

            <form onSubmit={handlePacienteSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Nome Completo *</label>
                <input
                  type="text"
                  name="nome"
                  required
                  value={pacienteForm.nome}
                  onChange={handlePacienteChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">E-mail *</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={pacienteForm.email}
                  onChange={handlePacienteChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Telefone</label>
                <input
                  type="text"
                  name="telefone"
                  value={pacienteForm.telefone}
                  onChange={handlePacienteChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">CPF</label>
                <input
                  type="text"
                  name="cpf"
                  value={pacienteForm.cpf}
                  onChange={handlePacienteChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                />
              </div>

              {/* CEP COM BUSCA AUTOMÁTICA */}
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">
                  CEP
                  <span className="text-xs text-gray-400 ml-2">(Digite o CEP para buscar endereço)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    name="cep"
                    value={pacienteForm.cep}
                    onChange={handleCepChange}
                    placeholder="00000-000"
                    maxLength={9}
                    className="flex-1 px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                    style={{ color: '#1a1a1a' }}
                  />
                  <button
                    type="button"
                    onClick={() => buscarCep(pacienteForm.cep)}
                    disabled={modalLoading || pacienteForm.cep.replace(/\D/g, '').length !== 8}
                    className={`px-4 py-3 rounded-xl font-semibold whitespace-nowrap transition-all ${
                      modalLoading || pacienteForm.cep.replace(/\D/g, '').length !== 8
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-lg'
                    }`}
                  >
                    {modalLoading ? '...' : 'Buscar'}
                  </button>
                </div>
                {pacienteForm.cep && pacienteForm.cep.replace(/\D/g, '').length === 8 && (
                  <p className="text-xs text-green-600 mt-1">CEP válido! Preencha o número abaixo.</p>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Rua</label>
                <input
                  type="text"
                  name="endereco"
                  value={pacienteForm.endereco}
                  onChange={handlePacienteChange}
                  placeholder="Rua, Avenida, etc."
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                  readOnly={!!pacienteForm.cep}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Número *</label>
                <input
                  type="text"
                  name="numero"
                  required
                  value={pacienteForm.numero}
                  onChange={handlePacienteChange}
                  placeholder="Número da residência"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Complemento</label>
                <input
                  type="text"
                  name="complemento"
                  value={pacienteForm.complemento}
                  onChange={handlePacienteChange}
                  placeholder="Apartamento, Bloco, etc."
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Cidade</label>
                <input
                  type="text"
                  name="cidade"
                  value={pacienteForm.cidade}
                  onChange={handlePacienteChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                  readOnly={!!pacienteForm.cep}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Estado</label>
                <input
                  type="text"
                  name="estado"
                  value={pacienteForm.estado}
                  onChange={handlePacienteChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                  readOnly={!!pacienteForm.cep}
                  maxLength={2}
                />
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  type="submit"
                  disabled={modalLoading}
                  className={`flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-bold transition-all ${
                    modalLoading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-lg'
                  }`}
                >
                  {modalLoading ? 'Salvando...' : modalMode === 'create' ? 'Cadastrar' : 'Atualizar'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPacienteModal(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-50 transition-all"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL: NOVO/EDITAR MÉDICO ===== */}
      {showMedicoModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {modalMode === 'create' ? 'Novo Médico' : 'Editar Médico'}
              </h2>
              <button onClick={() => setShowMedicoModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ✕
              </button>
            </div>

            <form onSubmit={handleMedicoSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Nome Completo *</label>
                <input
                  type="text"
                  name="nome"
                  required
                  value={medicoForm.nome}
                  onChange={handleMedicoChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">CRM *</label>
                <input
                  type="text"
                  name="crm"
                  required
                  value={medicoForm.crm}
                  onChange={handleMedicoChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Especialidade *</label>
                <select
                  name="especialidade_id"
                  required
                  value={medicoForm.especialidade_id}
                  onChange={handleMedicoChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                >
                  <option value="" style={{ color: '#1a1a1a' }}>Selecione uma especialidade</option>
                  {especialidades.map((esp) => (
                    <option key={esp.id} value={esp.id} style={{ color: '#1a1a1a' }}>{esp.nome}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">E-mail *</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={medicoForm.email}
                  onChange={handleMedicoChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Telefone</label>
                <input
                  type="text"
                  name="telefone"
                  value={medicoForm.telefone}
                  onChange={handleMedicoChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Biografia</label>
                <textarea
                  name="biografia"
                  rows={3}
                  value={medicoForm.biografia}
                  onChange={handleMedicoChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 resize-none text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                  placeholder="Descreva a experiência e formação do médico..."
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Status</label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="ativo"
                      checked={medicoForm.ativo}
                      onChange={handleMedicoChange}
                      className="w-5 h-5 text-blue-600 border-2 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-gray-700">Ativo</span>
                  </label>
                  <span className="text-xs text-gray-400">
                    {medicoForm.ativo ? 'Médico disponível' : 'Médico inativo'}
                  </span>
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  type="submit"
                  disabled={modalLoading}
                  className={`flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-bold transition-all ${
                    modalLoading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-lg'
                  }`}
                >
                  {modalLoading ? 'Salvando...' : modalMode === 'create' ? 'Cadastrar' : 'Atualizar'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowMedicoModal(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-50 transition-all"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL: NOVA/EDITAR CONSULTA ===== */}
      {showConsultaModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {modalMode === 'create' ? 'Nova Consulta' : 'Editar Consulta'}
              </h2>
              <button onClick={() => setShowConsultaModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ✕
              </button>
            </div>

            <form onSubmit={handleConsultaSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Paciente *</label>
                <select
                  name="paciente_id"
                  required
                  value={consultaForm.paciente_id}
                  onChange={handleConsultaChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                >
                  <option value="" style={{ color: '#1a1a1a' }}>Selecione um paciente</option>
                  {pacientes.map((p) => (
                    <option key={p.id} value={p.id} style={{ color: '#1a1a1a' }}>{p.nome_completo}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Médico *</label>
                <select
                  name="medico_id"
                  required
                  value={consultaForm.medico_id}
                  onChange={handleConsultaChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                >
                  <option value="" style={{ color: '#1a1a1a' }}>Selecione um médico</option>
                  {medicos.filter(m => m.ativo !== false).map((m) => (
                    <option key={m.id} value={m.id} style={{ color: '#1a1a1a' }}>{m.nome_completo} - {m.especialidade}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Especialidade *</label>
                <select
                  name="especialidade_id"
                  required
                  value={consultaForm.especialidade_id}
                  onChange={handleConsultaChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                >
                  <option value="" style={{ color: '#1a1a1a' }}>Selecione uma especialidade</option>
                  {especialidades.map((e) => (
                    <option key={e.id} value={e.id} style={{ color: '#1a1a1a' }}>{e.nome}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Data *</label>
                  <input
                    type="date"
                    name="data"
                    required
                    value={consultaForm.data}
                    onChange={handleConsultaChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                    style={{ color: '#1a1a1a' }}
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Hora *</label>
                  <input
                    type="time"
                    name="hora"
                    required
                    value={consultaForm.hora}
                    onChange={handleConsultaChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                    style={{ color: '#1a1a1a' }}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Status</label>
                <select
                  name="status"
                  value={consultaForm.status}
                  onChange={handleConsultaChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                >
                  <option value="AGENDADA" style={{ color: '#1a1a1a' }}>Agendada</option>
                  <option value="CONFIRMADA" style={{ color: '#1a1a1a' }}>Confirmada</option>
                  <option value="EM_ANDAMENTO" style={{ color: '#1a1a1a' }}>Em Andamento</option>
                  <option value="REALIZADA" style={{ color: '#1a1a1a' }}>Realizada</option>
                  <option value="CANCELADA" style={{ color: '#1a1a1a' }}>Cancelada</option>
                  <option value="FALTOU" style={{ color: '#1a1a1a' }}>Faltou</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Motivo</label>
                <textarea
                  name="motivo"
                  rows={2}
                  value={consultaForm.motivo}
                  onChange={handleConsultaChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 resize-none text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                  placeholder="Descreva o motivo da consulta..."
                />
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  type="submit"
                  disabled={modalLoading}
                  className={`flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-bold transition-all ${
                    modalLoading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-lg'
                  }`}
                >
                  {modalLoading ? 'Salvando...' : modalMode === 'create' ? 'Cadastrar' : 'Atualizar'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowConsultaModal(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-50 transition-all"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL DO MAPA - CORRIGIDO ===== */}
      {showMapModal && pacienteSelecionado && isMounted && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-blue-600 to-indigo-700">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Localização: {pacienteSelecionado.nome_completo}
              </h3>
              <button 
                onClick={() => setShowMapModal(false)} 
                className="text-white hover:text-gray-200 transition-colors text-2xl"
              >
                ✕
              </button>
            </div>
            
            <div className="p-4">
              <div 
                className="relative overflow-hidden rounded-xl"
                style={{ height: '450px', width: '100%', position: 'relative' }}
              >
                <MapContainer
                  key="modal-mapa"
                  center={[pacienteSelecionado.latitude || -23.5505, pacienteSelecionado.longitude || -46.6333]}
                  zoom={15}
                  style={{ 
                    height: '100%', 
                    width: '100%',
                    position: 'absolute',
                    top: 0,
                    left: 0
                  }}
                  className="z-0 rounded-xl"
                  zoomControl={true}
                  scrollWheelZoom={true}
                  dragging={true}
                >
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, &copy; <a href="https://carto.com/">CARTO</a>'
                  />
                  <Marker position={[pacienteSelecionado.latitude || -23.5505, pacienteSelecionado.longitude || -46.6333]}>
                    <Popup>
                      <div className="text-sm">
                        <p className="font-bold text-gray-800">{pacienteSelecionado.nome_completo}</p>
                        <p className="text-gray-600 text-xs mt-1">
                          <span className="font-semibold">Endereço:</span> {pacienteSelecionado.endereco}
                        </p>
                        <p className="text-gray-600 text-xs">
                          <span className="font-semibold">Cidade:</span> {pacienteSelecionado.cidade} - {pacienteSelecionado.estado}
                        </p>
                      </div>
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
              
              <div className="mt-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-4 border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-400 font-semibold">Endereço</p>
                    <p className="text-gray-800 font-medium">{pacienteSelecionado.endereco}, {pacienteSelecionado.numero}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 font-semibold">Cidade</p>
                    <p className="text-gray-800 font-medium">{pacienteSelecionado.cidade} - {pacienteSelecionado.estado}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 font-semibold">CEP</p>
                    <p className="text-gray-800 font-medium">{pacienteSelecionado.cep || 'Não informado'}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 font-semibold">Status</p>
                    <p className={`font-medium ${pacienteSelecionado.ativo ? 'text-green-600' : 'text-red-600'}`}>
                      {pacienteSelecionado.ativo ? 'Ativo' : 'Inativo'}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => {
                    setShowMapModal(false);
                    setActiveTab('pacientes');
                  }}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  Ver detalhes do paciente
                </button>
                <button
                  onClick={() => setShowMapModal(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-2.5 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-gray-200 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center text-sm text-gray-400">
          <p>© 2026 Clinix Flow - Painel Administrativo</p>
          <div className="flex gap-4 mt-2 sm:mt-0">
            <Link href="/" className="hover:text-blue-600 transition-colors">Início</Link>
            <Link href="/medicos" className="hover:text-blue-600 transition-colors">Médicos</Link>
            <Link href="/paciente/agendar" className="hover:text-blue-600 transition-colors">Agendar</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}