'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface MedicoData {
  id: number;
  nome: string;
  email: string;
  role: string;
  especialidade?: string;
  especialidade_id?: number;
  token?: string;
  nome_completo?: string;
}

interface Paciente {
  id: number;
  nome_completo: string;
  idade: number;
  ultima_consulta: string;
  status: string;
  telefone: string;
  email: string;
}

interface Consulta {
  id: number;
  paciente: string;
  paciente_id: number;
  horario: string;
  motivo: string;
  status: string;
  data: string;
}

interface Prescricao {
  id: number;
  paciente: string;
  paciente_id: number;
  data: string;
  medicamentos: string;
  orientacoes: string;
  status: string;
}

export default function MedicoPainel() {
  const router = useRouter();
  const [medicoData, setMedicoData] = useState<MedicoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Dados do banco
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [consultasHoje, setConsultasHoje] = useState<Consulta[]>([]);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [prescricoes, setPrescricoes] = useState<Prescricao[]>([]);
  const [estatisticas, setEstatisticas] = useState({
    totalPacientes: 0,
    consultasHoje: 0,
    consultasMes: 0,
    avaliacao: 4.9
  });

  // Modals
  const [showPacienteModal, setShowPacienteModal] = useState(false);
  const [showConsultaModal, setShowConsultaModal] = useState(false);
  const [showPrescricaoModal, setShowPrescricaoModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [erro, setErro] = useState('');

  // Formulários
  const [pacienteForm, setPacienteForm] = useState({
    nome: '',
    email: '',
    telefone: '',
    data_nascimento: '',
    cpf: ''
  });

  const [consultaForm, setConsultaForm] = useState({
    paciente_id: '',
    data: '',
    hora: '',
    motivo: ''
  });

  const [prescricaoForm, setPrescricaoForm] = useState({
    paciente_id: '',
    medicamentos: '',
    orientacoes: '',
    observacoes: ''
  });

  useEffect(() => {
    const medicoToken = sessionStorage.getItem('medicoToken');
    console.log('🔍 Token bruto do médico:', medicoToken);
    
    if (!medicoToken) {
      console.log('❌ Token não encontrado, redirecionando para login');
      router.push('/login');
      return;
    }

    try {
      const data = JSON.parse(medicoToken);
      console.log('📊 Dados parseados do médico:', data);
      
      if (!data.nome && !data.nome_completo) {
        console.warn('⚠️ Nome do médico não encontrado nos dados:', data);
      }
      
      setMedicoData(data);
      if (data.id) {
        carregarDados(data.id);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar dados do médico:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const carregarDados = async (medicoId: number) => {
    try {
      setLoading(true);
      setErro('');

      console.log('🔄 Carregando dados do médico ID:', medicoId);

      // Pacientes
      const pacientesRes = await fetch(`/api/medico/pacientes?medico_id=${medicoId}`);
      if (pacientesRes.ok) {
        const pacientesData = await pacientesRes.json();
        setPacientes(Array.isArray(pacientesData) ? pacientesData : []);
        console.log('👥 Pacientes carregados:', pacientesData.length || 0);
      }

      // Consultas de hoje
      const consultasHojeRes = await fetch(`/api/medico/consultas/hoje?medico_id=${medicoId}`);
      if (consultasHojeRes.ok) {
        const consultasHojeData = await consultasHojeRes.json();
        setConsultasHoje(Array.isArray(consultasHojeData) ? consultasHojeData : []);
        console.log('📅 Consultas de hoje:', consultasHojeData.length || 0);
      }

      // Todas as consultas
      const consultasRes = await fetch(`/api/medico/consultas?medico_id=${medicoId}`);
      if (consultasRes.ok) {
        const consultasData = await consultasRes.json();
        setConsultas(Array.isArray(consultasData) ? consultasData : []);
        console.log('📋 Total de consultas:', consultasData.length || 0);
      }

      // Prescrições - CORREÇÃO AQUI
      const prescricoesRes = await fetch(`/api/medico/prescricoes?medico_id=${medicoId}`);
      if (prescricoesRes.ok) {
        const prescricoesData = await prescricoesRes.json();
        console.log('💊 Dados brutos das prescrições:', prescricoesData);
        
        // Verifica se é array ou objeto com data
        let prescricoesArray = [];
        if (Array.isArray(prescricoesData)) {
          prescricoesArray = prescricoesData;
        } else if (prescricoesData && typeof prescricoesData === 'object') {
          // Se veio como { success: true, data: [...] }
          if (prescricoesData.data && Array.isArray(prescricoesData.data)) {
            prescricoesArray = prescricoesData.data;
          } 
          // Se veio com outra estrutura
          else if (prescricoesData.prescricoes && Array.isArray(prescricoesData.prescricoes)) {
            prescricoesArray = prescricoesData.prescricoes;
          }
          // Se veio como objeto com chaves numéricas
          else {
            const values = Object.values(prescricoesData);
            if (values.length > 0 && Array.isArray(values[0])) {
              prescricoesArray = values[0];
            } else if (values.some(v => typeof v === 'object' && v !== null)) {
              prescricoesArray = values.filter(v => typeof v === 'object' && v !== null);
            }
          }
        }
        
        // Garante que é um array
        prescricoesArray = Array.isArray(prescricoesArray) ? prescricoesArray : [];
        setPrescricoes(prescricoesArray);
        console.log('💊 Prescrições carregadas:', prescricoesArray.length);
      } else {
        console.warn('⚠️ Erro ao carregar prescrições:', await prescricoesRes.text());
        setPrescricoes([]);
      }

      // Estatísticas
      const statsRes = await fetch(`/api/medico/stats?medico_id=${medicoId}`);
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setEstatisticas(prev => ({ ...prev, ...statsData }));
        console.log('📊 Estatísticas carregadas:', statsData);
      }

      console.log('✅ Dados carregados com sucesso!');

    } catch (error) {
      console.error('❌ Erro ao carregar dados:', error);
      setErro('Erro ao carregar dados. Tente novamente.');
      setPrescricoes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    console.log('🚪 Usuário desconectado');
    sessionStorage.removeItem('medicoToken');
    router.push('/login');
  };

  // ===== PACIENTE =====
  const handlePacienteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPacienteForm({
      ...pacienteForm,
      [e.target.name]: e.target.value
    });
  };

  const handlePacienteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setErro('');

    try {
      const response = await fetch('/api/medico/pacientes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...pacienteForm,
          medico_id: medicoData?.id
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Paciente adicionado com sucesso!');
        setShowPacienteModal(false);
        setPacienteForm({
          nome: '',
          email: '',
          telefone: '',
          data_nascimento: '',
          cpf: ''
        });
        if (medicoData?.id) carregarDados(medicoData.id);
      } else {
        setErro(data.message || 'Erro ao adicionar paciente');
      }
    } catch (error) {
      console.error('Erro:', error);
      setErro('Erro ao conectar ao servidor.');
    } finally {
      setModalLoading(false);
    }
  };

  // ===== CONSULTA =====
  const handleConsultaChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setConsultaForm({
      ...consultaForm,
      [e.target.name]: e.target.value
    });
  };

  const handleConsultaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setErro('');

    try {
      const response = await fetch('/api/medico/consultas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...consultaForm,
          medico_id: medicoData?.id
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Consulta agendada com sucesso!');
        setShowConsultaModal(false);
        setConsultaForm({
          paciente_id: '',
          data: '',
          hora: '',
          motivo: ''
        });
        if (medicoData?.id) carregarDados(medicoData.id);
      } else {
        setErro(data.message || 'Erro ao agendar consulta');
      }
    } catch (error) {
      console.error('Erro:', error);
      setErro('Erro ao conectar ao servidor.');
    } finally {
      setModalLoading(false);
    }
  };

  // ===== PRESCRIÇÃO =====
  const handlePrescricaoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setPrescricaoForm({
      ...prescricaoForm,
      [e.target.name]: e.target.value
    });
  };

  const handlePrescricaoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setErro('');

    try {
      const response = await fetch('/api/medico/prescricoes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...prescricaoForm,
          medico_id: medicoData?.id
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Prescrição criada com sucesso!');
        setShowPrescricaoModal(false);
        setPrescricaoForm({
          paciente_id: '',
          medicamentos: '',
          orientacoes: '',
          observacoes: ''
        });
        if (medicoData?.id) carregarDados(medicoData.id);
      } else {
        setErro(data.message || 'Erro ao criar prescrição');
      }
    } catch (error) {
      console.error('Erro:', error);
      setErro('Erro ao conectar ao servidor.');
    } finally {
      setModalLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const cores = {
      'AGENDADA': 'bg-yellow-100 text-yellow-700',
      'CONFIRMADA': 'bg-green-100 text-green-700',
      'EM_ANDAMENTO': 'bg-blue-100 text-blue-700',
      'REALIZADA': 'bg-gray-100 text-gray-700',
      'CANCELADA': 'bg-red-100 text-red-700',
      'FALTOU': 'bg-red-100 text-red-700',
      'Ativa': 'bg-green-100 text-green-700',
      'Finalizada': 'bg-gray-100 text-gray-700'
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
      'FALTOU': 'Faltou',
      'Ativa': 'Ativa',
      'Finalizada': 'Finalizada'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getNomeMedico = () => {
    if (!medicoData) return 'Médico';
    return medicoData.nome || medicoData.nome_completo || 'Médico';
  };

  const getIniciais = () => {
    const nome = getNomeMedico();
    if (nome === 'Médico') return 'M';
    return nome.charAt(0).toUpperCase() || 'M';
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

  if (!medicoData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <header className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 shadow-lg">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Painel do <span className="text-cyan-300">Médico</span>
                </h1>
                <p className="text-sm text-blue-200">Clinix Flow • Gestão de pacientes</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-2xl border border-white/10">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {getIniciais()}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold text-white">
                    {getNomeMedico()}
                  </p>
                  <p className="text-xs text-blue-200">
                    {medicoData.especialidade || 'Médico'}
                  </p>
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
        {erro && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
            {erro}
          </div>
        )}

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
                  onClick={() => setActiveTab('prescricoes')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'prescricoes'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  Prescrições
                  <span className="ml-auto text-xs bg-gray-200 px-2 py-0.5 rounded-full">{prescricoes.length}</span>
                </button>
                <button
                  onClick={() => setActiveTab('prontuario')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'prontuario'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Prontuário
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
                          Bem-vindo, {getNomeMedico()}!
                        </h2>
                        <p className="text-blue-100">
                          {medicoData.especialidade || 'Médico'} • Clinix Flow
                        </p>
                      </div>
                      <div className="flex gap-3 mt-4 md:mt-0">
                        <button 
                          onClick={() => setShowConsultaModal(true)}
                          className="bg-white text-blue-600 px-6 py-2.5 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                        >
                          Nova Consulta
                        </button>
                        <button 
                          onClick={() => setShowPacienteModal(true)}
                          className="bg-white/20 backdrop-blur-sm px-6 py-2.5 rounded-xl font-semibold hover:bg-white/30 transition-all border border-white/20"
                        >
                          Novo Paciente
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
                        Ativos
                      </span>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-800">{pacientes.length}</h3>
                    <p className="text-sm text-gray-400">Pacientes ativos</p>
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-shadow border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-green-600 to-green-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-green-200">
                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <span className="text-sm font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        Hoje
                      </span>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-800">{consultasHoje.length}</h3>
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
                        Mês
                      </span>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-800">{consultas.length}</h3>
                    <p className="text-sm text-gray-400">Consultas no mês</p>
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-shadow border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-orange-600 to-orange-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-orange-200">
                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                      </div>
                      <span className="text-sm font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        {prescricoes.length}
                      </span>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-800">{prescricoes.length}</h3>
                    <p className="text-sm text-gray-400">Prescrições</p>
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
                        Minhas Consultas de Hoje
                      </h3>
                      <p className="text-sm text-gray-400">Agendamentos do dia</p>
                    </div>
                    <button 
                      onClick={() => setShowConsultaModal(true)}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-xl font-semibold hover:shadow-lg transition-all text-sm"
                    >
                      Nova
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
                              <p className="text-sm text-gray-400">{consulta.motivo}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                              {consulta.horario}
                            </span>
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(consulta.status)}`}>
                              {getStatusLabel(consulta.status)}
                            </span>
                            <Link
                              href={`/medico/atendimento/${consulta.id}`}
                              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium text-sm hover:shadow-lg transition-all"
                            >
                              Atender
                            </Link>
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

            {/* MEUS PACIENTES */}
            {activeTab === 'pacientes' && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-gray-50 to-white">
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Meus Pacientes
                    </h3>
                    <p className="text-sm text-gray-400">{pacientes.length} pacientes ativos</p>
                  </div>
                  <button 
                    onClick={() => setShowPacienteModal(true)}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    + Adicionar Paciente
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                  {pacientes.map((paciente) => (
                    <div key={paciente.id} className="border-2 border-gray-100 rounded-2xl p-4 hover:shadow-xl hover:border-blue-200 transition-all bg-white">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200">
                          {paciente.nome_completo?.charAt(0) || 'P'}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800">{paciente.nome_completo}</h4>
                          <p className="text-sm text-gray-400">{paciente.idade || 'N/A'} anos</p>
                        </div>
                      </div>
                      <div className="mt-3 flex justify-between items-center">
                        <span className="text-sm text-gray-600">Última consulta: {paciente.ultima_consulta || 'N/A'}</span>
                        <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                          {paciente.status || 'Ativo'}
                        </span>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button className="flex-1 bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-100 transition-all">
                          Prontuário
                        </button>
                        <button className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:shadow-lg transition-all">
                          Agendar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {pacientes.length === 0 && (
                  <div className="px-6 py-8 text-center text-gray-400">
                    Nenhum paciente cadastrado
                  </div>
                )}
              </div>
            )}

            {/* MINHAS CONSULTAS */}
            {activeTab === 'consultas' && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-gray-50 to-white">
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Minhas Consultas
                    </h3>
                    <p className="text-sm text-gray-400">{consultas.length} consultas no total</p>
                  </div>
                  <button 
                    onClick={() => setShowConsultaModal(true)}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    + Nova Consulta
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Paciente</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Data/Hora</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Motivo</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {consultas.map((consulta) => (
                        <tr key={consulta.id} className="hover:bg-blue-50/50 transition-colors">
                          <td className="px-4 py-4 font-medium text-gray-800">{consulta.paciente}</td>
                          <td className="px-4 py-4 text-gray-600">{consulta.data} {consulta.horario}</td>
                          <td className="px-4 py-4 text-gray-600">{consulta.motivo}</td>
                          <td className="px-4 py-4">
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(consulta.status)}`}>
                              {getStatusLabel(consulta.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {consultas.length === 0 && (
                    <div className="px-6 py-8 text-center text-gray-400">
                      Nenhuma consulta cadastrada
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PRESCRIÇÕES - CORRIGIDO */}
            {activeTab === 'prescricoes' && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-gray-50 to-white">
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      Prescrições
                    </h3>
                    <p className="text-sm text-gray-400">{prescricoes.length} prescrições registradas</p>
                  </div>
                  <button 
                    onClick={() => setShowPrescricaoModal(true)}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    + Nova Prescrição
                  </button>
                </div>
                <div className="divide-y divide-gray-100">
                  {prescricoes.length > 0 ? (
                    prescricoes.map((prescricao) => (
                      <div key={prescricao.id} className="p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center font-bold text-green-600 text-sm">
                                {prescricao.paciente?.charAt(0) || 'P'}
                              </div>
                              <div>
                                <h4 className="font-semibold text-gray-800">{prescricao.paciente}</h4>
                                <p className="text-sm text-gray-400">{prescricao.data}</p>
                              </div>
                            </div>
                            <div className="mt-3 ml-14">
                              <p className="text-sm font-medium text-gray-600">Medicamentos:</p>
                              <ul className="list-disc list-inside text-sm text-gray-600 ml-4">
                                {prescricao.medicamentos?.split('\n').map((item, i) => (
                                  <li key={i}>{item}</li>
                                ))}
                              </ul>
                              {prescricao.orientacoes && (
                                <>
                                  <p className="text-sm font-medium text-gray-600 mt-2">Orientações:</p>
                                  <p className="text-sm text-gray-500">{prescricao.orientacoes}</p>
                                </>
                              )}
                            </div>
                          </div>
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(prescricao.status || 'Ativa')}`}>
                            {getStatusLabel(prescricao.status || 'Ativa')}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="px-6 py-12 text-center text-gray-400">
                      <div className="text-4xl mb-2">💊</div>
                      <p>Nenhuma prescrição registrada</p>
                      <p className="text-sm mt-1">Clique em "Nova Prescrição" para criar a primeira</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PRONTUÁRIO */}
            {activeTab === 'prontuario' && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Prontuário
                </h2>

                <div className="mb-6">
                  <div className="flex gap-4">
                    <input
                      type="text"
                      placeholder="Buscar paciente..."
                      className="flex-1 px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 transition-all text-gray-900"
                      style={{ color: '#1a1a1a' }}
                    />
                    <button className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2 rounded-xl font-semibold hover:shadow-lg transition-all">
                      Buscar
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {pacientes.map((paciente) => (
                    <div key={paciente.id} className="border-2 border-gray-100 rounded-2xl p-4 hover:shadow-xl hover:border-blue-200 transition-all bg-white">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-gray-800">{paciente.nome_completo}</h4>
                          <p className="text-sm text-gray-400">{paciente.idade || 'N/A'} anos</p>
                        </div>
                        <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                          Ver Prontuário Completo →
                        </button>
                      </div>
                      <div className="mt-3 text-sm text-gray-600">
                        <p>Última consulta: {paciente.ultima_consulta || 'N/A'}</p>
                        <p className="mt-1">Histórico: {consultas.filter(c => c.paciente === paciente.nome_completo).length} consultas realizadas</p>
                      </div>
                    </div>
                  ))}
                  {pacientes.length === 0 && (
                    <div className="px-6 py-8 text-center text-gray-400">
                      Nenhum paciente cadastrado
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="border-t border-gray-200 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center text-sm text-gray-400">
          <p>© 2026 Clinix Flow - Painel do Médico</p>
          <div className="flex gap-4 mt-2 sm:mt-0">
            <Link href="/" className="hover:text-blue-600 transition-colors">Início</Link>
            <Link href="/medicos" className="hover:text-blue-600 transition-colors">Médicos</Link>
            <Link href="/paciente/agendar" className="hover:text-blue-600 transition-colors">Agendar</Link>
          </div>
        </div>
      </footer>

      {/* ===== MODAIS ===== */}
      {/* MODAL: NOVO PACIENTE */}
      {showPacienteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Novo Paciente</h2>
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
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Data de Nascimento</label>
                <input
                  type="date"
                  name="data_nascimento"
                  value={pacienteForm.data_nascimento}
                  onChange={handlePacienteChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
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
                  {modalLoading ? 'Salvando...' : 'Adicionar Paciente'}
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

      {/* MODAL: NOVA CONSULTA */}
      {showConsultaModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Nova Consulta</h2>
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
                <label className="text-sm font-semibold text-gray-700 block mb-1">Motivo</label>
                <textarea
                  name="motivo"
                  rows={2}
                  value={consultaForm.motivo}
                  onChange={handleConsultaChange}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 resize-none text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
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
                  {modalLoading ? 'Salvando...' : 'Agendar'}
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

      {/* MODAL: NOVA PRESCRIÇÃO */}
      {showPrescricaoModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Nova Prescrição</h2>
              <button onClick={() => setShowPrescricaoModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ✕
              </button>
            </div>
            <form onSubmit={handlePrescricaoSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Paciente *</label>
                <select
                  name="paciente_id"
                  required
                  value={prescricaoForm.paciente_id}
                  onChange={handlePrescricaoChange}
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
                <label className="text-sm font-semibold text-gray-700 block mb-1">Medicamentos *</label>
                <textarea
                  name="medicamentos"
                  required
                  rows={3}
                  value={prescricaoForm.medicamentos}
                  onChange={handlePrescricaoChange}
                  placeholder="Ex: Dipirona 500mg - 1 comprimido a cada 6h"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 resize-none text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Orientações</label>
                <textarea
                  name="orientacoes"
                  rows={2}
                  value={prescricaoForm.orientacoes}
                  onChange={handlePrescricaoChange}
                  placeholder="Orientações para o paciente..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 resize-none text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Observações</label>
                <textarea
                  name="observacoes"
                  rows={2}
                  value={prescricaoForm.observacoes}
                  onChange={handlePrescricaoChange}
                  placeholder="Observações adicionais..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-blue-400 resize-none text-gray-900 transition-all"
                  style={{ color: '#1a1a1a' }}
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
                  {modalLoading ? 'Salvando...' : 'Criar Prescrição'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPrescricaoModal(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-50 transition-all"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}