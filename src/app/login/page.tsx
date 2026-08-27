'use client';

import Image from "next/image";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [tipoUsuario, setTipoUsuario] = useState<'CLIENTE' | 'MEDICO' | 'RESTRITO_ADMIN'>('CLIENTE');
  const router = useRouter();

  useEffect(() => {
    const user = localStorage.getItem('usuarioLogado');
    const admin = sessionStorage.getItem('adminToken');
    const medico = sessionStorage.getItem('medicoToken');
    
    if (user) {
      router.push('/');
    } else if (admin) {
      router.push('/adm_painel');
    } else if (medico) {
      router.push('/medico_painel');
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ login, senha, role: tipoUsuario }),
      });

      const data = await response.json();
      console.log('📦 Resposta da API:', data);

      if (!response.ok) {
        return alert(data.message || 'Erro ao realizar o login.');
      }

      // ===== ADMIN =====
      if (tipoUsuario === 'RESTRITO_ADMIN') {
        sessionStorage.setItem(
          'adminToken',
          JSON.stringify({ 
            token: data.token || 'mock-token', 
            role: 'RESTRITO_ADMIN',
            nome: data.nome || data.user?.nome,
            id: data.id || data.user?.id,
            email: data.email || data.user?.email
          })
        );
        alert('Login de Administrador realizado!');
        router.push('/adm_painel');
      } 
      // ===== MÉDICO =====
      else if (tipoUsuario === 'MEDICO') {
        const medicoData = {
          id: data.id || data.user?.id,
          nome: data.nome || data.user?.nome || 'Médico',
          email: data.email || data.user?.email,
          role: 'MEDICO',
          especialidade: data.especialidade || data.user?.especialidade || 'Médico',
          especialidade_id: data.especialidade_id || data.user?.especialidade_id,
          token: data.token || 'mock-token'
        };
        
        console.log('💾 Salvando dados do médico:', medicoData);
        
        sessionStorage.setItem('medicoToken', JSON.stringify(medicoData));
        
        const saved = JSON.parse(sessionStorage.getItem('medicoToken') || '{}');
        console.log('✅ Dados salvos no sessionStorage:', saved);
        
        alert('Login de Médico realizado!');
        router.push('/medico_painel');
      }
      // ===== CLIENTE =====
      else {
        localStorage.setItem(
          'usuarioLogado', 
          JSON.stringify({ 
            nome: data.nome || data.user?.nome,
            id: data.id || data.user?.id,
            email: data.email || data.user?.email
          })
        );

        window.dispatchEvent(new Event('authChange'));
        alert('Login realizado com sucesso!');
        router.push('/');
      }
    } catch (error) {
      console.error('❌ Erro ao conectar com a API de login:', error);
      alert('Erro ao conectar ao servidor.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-blue-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full overflow-hidden shadow-lg shadow-blue-200 mb-4">
            <Image
              src="/logo_clinica.png"
              alt="Clinix Flow"
              width={80}
              height={80}
              className="w-full h-full object-cover"
              priority
            />
          </div>
          <h1 className="text-3xl font-bold text-blue-600">Clinix Flow</h1>
          <p className="text-gray-600 mt-2 text-sm">Sua saúde em boas mãos</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8">
          <div className="grid grid-cols-3 gap-2 mb-6 bg-gray-100 p-1.5 rounded-2xl">
            <button
              type="button"
              onClick={() => setTipoUsuario('CLIENTE')}
              className={`py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                tipoUsuario === 'CLIENTE'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-blue-50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Paciente
            </button>
            <button
              type="button"
              onClick={() => setTipoUsuario('MEDICO')}
              className={`py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                tipoUsuario === 'MEDICO'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-blue-50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Médico
            </button>
            <button
              type="button"
              onClick={() => setTipoUsuario('RESTRITO_ADMIN')}
              className={`py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                tipoUsuario === 'RESTRITO_ADMIN'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-blue-50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Admin
            </button>
          </div>

          <div className="text-center mb-4">
            <span className="text-xs font-medium px-3 py-1 rounded-full bg-blue-100 text-blue-700">
              {tipoUsuario === 'CLIENTE' ? 'Acessando como Paciente' :
               tipoUsuario === 'MEDICO' ? 'Acessando como Médico' :
               'Acessando como Administrador'}
            </span>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">
                Usuário ou e-mail
              </label>
              <input
                type="text"
                required
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="Digite seu usuário ou e-mail"
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 bg-white outline-none focus:border-blue-400 transition-all text-gray-800"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">
                Senha
              </label>
              <input
                type="password"
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite sua senha"
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 bg-white outline-none focus:border-blue-400 transition-all text-gray-800"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-bold text-lg transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              {tipoUsuario === 'CLIENTE' ? 'Entrar como Paciente' :
               tipoUsuario === 'MEDICO' ? 'Entrar como Médico' :
               'Entrar como Administrador'}
            </button>
          </form>

          <div className="mt-6 text-center border-t border-gray-100 pt-6">
            <p className="text-gray-600 text-sm">
              Ainda não tem cadastro?{' '}
              <Link
                href="/cadastro"
                className="text-blue-600 font-semibold hover:text-blue-800"
              >
                Cadastre-se aqui
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}