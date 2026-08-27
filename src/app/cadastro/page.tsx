'use client';

import Image from "next/image";
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// Máscaras para campos
const mascaras = {
  cpf: (v: string) => {
    v = v.replace(/\D/g, '');
    if (v.length <= 3) return v;
    if (v.length <= 6) return v.replace(/(\d{3})(\d{1,3})/, '$1.$2');
    if (v.length <= 9) return v.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
    return v.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
  },
  telefone: (v: string) => {
    v = v.replace(/\D/g, '');
    if (v.length <= 2) return v;
    if (v.length <= 6) return v.replace(/(\d{2})(\d{1,4})/, '($1) $2');
    if (v.length <= 10) return v.replace(/(\d{2})(\d{4})(\d{1,4})/, '($1) $2-$3');
    return v.replace(/(\d{2})(\d{5})(\d{1,4})/, '($1) $2-$3');
  },
  cep: (v: string) => {
    v = v.replace(/\D/g, '');
    if (v.length <= 5) return v;
    return v.replace(/(\d{5})(\d{1,3})/, '$1-$2');
  }
};

export default function CadastroPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(false);
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [confirmarSenhaVisivel, setConfirmarSenhaVisivel] = useState(false);
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    usuario: '',
    senha: '',
    confirmarSenha: '',
    telefone: '',
    dataNascimento: '',
    cpf: '',
    cep: '',
    endereco: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: '',
  });

  const getSenhaForca = (senha: string) => {
    let forca = 0;
    if (senha.length >= 6) forca++;
    if (senha.length >= 10) forca++;
    if (/[a-z]/.test(senha) && /[A-Z]/.test(senha)) forca++;
    if (/\d/.test(senha)) forca++;
    if (/[^a-zA-Z0-9]/.test(senha)) forca++;
    return forca;
  };

  const forcaSenha = getSenhaForca(formData.senha);
  const coresSenha = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];
  const textosSenha = ['', 'Muito fraca', 'Fraca', 'Média', 'Forte', 'Muito forte'];

  const buscarEnderecoPorCep = async (cep: string) => {
    const cepLimpo = cep.replace(/\D/g, '');
    
    if (cepLimpo.length !== 8) {
      return;
    }

    setBuscandoCep(true);
    setErro('');

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const data = await response.json();

      if (data.erro) {
        setErro('CEP não encontrado');
        setFormData(prev => ({
          ...prev,
          endereco: '',
          bairro: '',
          cidade: '',
          estado: '',
          complemento: ''
        }));
        setBuscandoCep(false);
        return;
      }

      setFormData(prev => ({
        ...prev,
        endereco: data.logradouro || '',
        bairro: data.bairro || '',
        cidade: data.localidade || '',
        estado: data.uf || '',
        complemento: data.complemento || ''
      }));

    } catch (error) {
      console.error('Erro ao buscar CEP:', error);
      setErro('Erro ao buscar o CEP. Tente novamente.');
    } finally {
      setBuscandoCep(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    let valorFormatado = value;
    
    if (name === 'cpf') {
      valorFormatado = mascaras.cpf(value);
    } else if (name === 'telefone') {
      valorFormatado = mascaras.telefone(value);
    } else if (name === 'cep') {
      valorFormatado = mascaras.cep(value);
      const cepLimpo = value.replace(/\D/g, '');
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      if (cepLimpo.length === 8) {
        buscarEnderecoPorCep(cepLimpo);
      } else if (cepLimpo.length > 0 && cepLimpo.length < 8) {
        setFormData(prev => ({
          ...prev,
          cep: valorFormatado,
          endereco: '',
          bairro: '',
          cidade: '',
          estado: '',
          complemento: ''
        }));
        return;
      } else if (cepLimpo.length === 0) {
        setFormData(prev => ({
          ...prev,
          cep: '',
          endereco: '',
          bairro: '',
          cidade: '',
          estado: '',
          complemento: ''
        }));
        return;
      }
    }

    setFormData(prev => ({
      ...prev,
      [name]: valorFormatado
    }));
  };

  const validarCampos = () => {
    if (!formData.nome.trim()) {
      setErro('Nome completo é obrigatório');
      return false;
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setErro('E-mail inválido');
      return false;
    }
    if (!formData.usuario.trim() || formData.usuario.length < 3) {
      setErro('Usuário deve ter no mínimo 3 caracteres');
      return false;
    }
    if (formData.senha.length < 6) {
      setErro('Senha deve ter no mínimo 6 caracteres');
      return false;
    }
    if (formData.senha !== formData.confirmarSenha) {
      setErro('Senhas não coincidem');
      return false;
    }
    if (formData.cep.replace(/\D/g, '').length > 0 && formData.cep.replace(/\D/g, '').length < 8) {
      setErro('CEP inválido');
      return false;
    }
    if (formData.numero && isNaN(Number(formData.numero))) {
      setErro('Número deve ser um valor válido');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');

    if (!validarCampos()) return;

    setLoading(true);

    try {
      const response = await fetch('/api/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          cep: formData.cep.replace(/\D/g, ''),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErro(data.message || 'Erro ao cadastrar');
        setLoading(false);
        return;
      }

      setSucesso(true);
      setTimeout(() => router.push('/login'), 2000);
    } catch (error) {
      setErro('Erro ao conectar ao servidor');
    } finally {
      setLoading(false);
    }
  };

  // Ícones SVG
  const IconUser = () => (
    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );

  const IconLocation = () => (
    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );

  const IconLock = () => (
    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  );

  const IconMail = () => (
    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );

  const IconUserCircle = () => (
    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );

  const IconCalendar = () => (
    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );

  const IconCpf = () => (
    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
    </svg>
  );

  const IconPhone = () => (
    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  );

  const IconCep = () => (
    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );

  const IconBuilding = () => (
    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  );

  const IconEye = () => (
    <svg className="w-5 h-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );

  const IconEyeOff = () => (
    <svg className="w-5 h-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );

  const IconCheck = () => (
    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
  );

  const IconX = () => (
    <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full overflow-hidden shadow-lg shadow-blue-200 mb-3">
            <Image
              src="/logo_clinica.png"
              alt="Clinix Flow"
              width={80}
              height={80}
              className="w-full h-full object-cover"
              priority
            />
          </div>
          <h1 className="text-3xl font-bold text-blue-600">Criar Conta</h1>
          <p className="text-gray-500 text-sm mt-1">Preencha os dados para se cadastrar</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8">
          {sucesso && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-4 text-sm flex items-center gap-2">
              <span className="text-xl">✅</span>
              Cadastro realizado! Redirecionando...
            </div>
          )}

          {erro && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm flex items-center gap-2">
              <span className="text-xl">⚠️</span>
              {erro}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Seção: Dados Pessoais */}
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <IconUser />
                <h3 className="font-semibold text-gray-700">Dados Pessoais</h3>
                <span className="text-xs text-gray-400 ml-auto">* obrigatório</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    Nome Completo *
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-2.5">
                      <IconUserCircle />
                    </div>
                    <input
                      type="text"
                      name="nome"
                      required
                      value={formData.nome}
                      onChange={handleChange}
                      placeholder="Seu nome completo"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    E-mail *
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-2.5">
                      <IconMail />
                    </div>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="seu@email.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    Usuário *
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-2.5">
                      <IconUser />
                    </div>
                    <input
                      type="text"
                      name="usuario"
                      required
                      value={formData.usuario}
                      onChange={handleChange}
                      placeholder="Nome de usuário"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    Data Nascimento
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-2.5">
                      <IconCalendar />
                    </div>
                    <input
                      type="date"
                      name="dataNascimento"
                      value={formData.dataNascimento}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    CPF
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-2.5">
                      <IconCpf />
                    </div>
                    <input
                      type="text"
                      name="cpf"
                      value={formData.cpf}
                      onChange={handleChange}
                      placeholder="000.000.000-00"
                      maxLength={14}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    Telefone
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-2.5">
                      <IconPhone />
                    </div>
                    <input
                      type="text"
                      name="telefone"
                      value={formData.telefone}
                      onChange={handleChange}
                      placeholder="(11) 99999-9999"
                      maxLength={15}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Seção: Endereço */}
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <IconLocation />
                <h3 className="font-semibold text-gray-700">Endereço</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    CEP
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-2.5">
                      <IconCep />
                    </div>
                    <input
                      type="text"
                      name="cep"
                      value={formData.cep}
                      onChange={handleChange}
                      placeholder="00000-000"
                      maxLength={9}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700"
                    />
                    {buscandoCep && (
                      <div className="absolute right-3 top-2.5">
                        <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    )}
                  </div>
                  {buscandoCep && (
                    <p className="text-xs text-blue-500 mt-1">Buscando endereço...</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    Endereço
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-2.5">
                      <IconBuilding />
                    </div>
                    <input
                      type="text"
                      name="endereco"
                      value={formData.endereco}
                      onChange={handleChange}
                      placeholder="Rua, Avenida..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-gray-200 bg-gray-100 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700 cursor-default"
                      readOnly
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    Número
                  </label>
                  <input
                    type="text"
                    name="numero"
                    value={formData.numero}
                    onChange={handleChange}
                    placeholder="123"
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    Complemento
                  </label>
                  <input
                    type="text"
                    name="complemento"
                    value={formData.complemento}
                    onChange={handleChange}
                    placeholder="Apto, Bloco..."
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    Bairro
                  </label>
                  <input
                    type="text"
                    name="bairro"
                    value={formData.bairro}
                    onChange={handleChange}
                    placeholder="Bairro"
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 bg-gray-100 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700 cursor-default"
                    readOnly
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    Cidade
                  </label>
                  <input
                    type="text"
                    name="cidade"
                    value={formData.cidade}
                    onChange={handleChange}
                    placeholder="Cidade"
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 bg-gray-100 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700 cursor-default"
                    readOnly
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    Estado
                  </label>
                  <input
                    type="text"
                    name="estado"
                    value={formData.estado}
                    onChange={handleChange}
                    placeholder="UF"
                    maxLength={2}
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 bg-gray-100 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700 uppercase cursor-default"
                    readOnly
                  />
                </div>
              </div>
            </div>

            {/* Seção: Senha */}
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <IconLock />
                <h3 className="font-semibold text-gray-700">Senha</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    Senha *
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-2.5">
                      <IconLock />
                    </div>
                    <input
                      type={senhaVisivel ? 'text' : 'password'}
                      name="senha"
                      required
                      value={formData.senha}
                      onChange={handleChange}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700"
                    />
                    <button
                      type="button"
                      onClick={() => setSenhaVisivel(!senhaVisivel)}
                      className="absolute right-3 top-2.5"
                    >
                      {senhaVisivel ? <IconEyeOff /> : <IconEye />}
                    </button>
                  </div>
                  {formData.senha && (
                    <div className="mt-1.5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${coresSenha[forcaSenha] || 'bg-gray-200'} transition-all duration-300`}
                            style={{ width: `${(forcaSenha / 5) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500">{textosSenha[forcaSenha]}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600 block mb-1">
                    Confirmar Senha *
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-2.5">
                      <IconLock />
                    </div>
                    <input
                      type={confirmarSenhaVisivel ? 'text' : 'password'}
                      name="confirmarSenha"
                      required
                      value={formData.confirmarSenha}
                      onChange={handleChange}
                      placeholder="Confirme sua senha"
                      className={`w-full pl-10 pr-10 py-2.5 rounded-xl border-2 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-gray-700 ${
                        formData.confirmarSenha && formData.senha !== formData.confirmarSenha
                          ? 'border-red-400 focus:border-red-400'
                          : formData.confirmarSenha && formData.senha === formData.confirmarSenha
                          ? 'border-green-400 focus:border-green-400'
                          : 'border-gray-200 focus:border-blue-400'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setConfirmarSenhaVisivel(!confirmarSenhaVisivel)}
                      className="absolute right-3 top-2.5"
                    >
                      {confirmarSenhaVisivel ? <IconEyeOff /> : <IconEye />}
                    </button>
                  </div>
                  {formData.confirmarSenha && formData.senha !== formData.confirmarSenha && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <IconX /> Senhas não coincidem
                    </p>
                  )}
                  {formData.confirmarSenha && formData.senha === formData.confirmarSenha && (
                    <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                      <IconCheck /> Senhas coincidem
                    </p>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-3.5 rounded-xl font-bold text-lg transition-all shadow-lg shadow-blue-200 hover:shadow-xl hover:scale-[1.02] ${
                loading ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Cadastrando...
                </span>
              ) : (
                'Criar Conta'
              )}
            </button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-gray-500 text-sm">
              Já tem uma conta?{' '}
              <Link href="/login" className="text-blue-600 font-semibold hover:text-blue-800 hover:underline transition-all">
                Faça login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}