// src/app/api/login/route.ts
import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { login, senha, role } = await request.json();

    if (!login || !senha || !role) {
      return NextResponse.json(
        { message: 'Todos os campos são obrigatórios' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    let query = '';
    let params = [];

    if (role === 'MEDICO') {
      // Buscar dados específicos do médico - apenas colunas que existem
      query = `
        SELECT 
          u.id,
          u.nome,
          u.email,
          u.usuario,
          u.role,
          u.telefone,
          u.cpf,
          u.data_nascimento,
          /* u.endereco, - COMENTADO: coluna não existe */
          /* u.numero, - COMENTADO: coluna não existe */
          /* u.complemento, - COMENTADO: coluna não existe */
          /* u.bairro, - COMENTADO: coluna não existe */
          /* u.cidade, - COMENTADO: coluna não existe */
          /* u.estado, - COMENTADO: coluna não existe */
          /* u.cep, - COMENTADO: coluna não existe */
          m.especialidade_id,
          e.nome as especialidade,
          m.crm
        FROM usuarios u
        LEFT JOIN medicos m ON u.id = m.usuario_id
        LEFT JOIN especialidades e ON m.especialidade_id = e.id
        WHERE (u.email = ? OR u.usuario = ?) 
          AND u.senha = ? 
          AND u.role = ?
      `;
      params = [login, login, senha, role];
    } else if (role === 'RESTRITO_ADMIN') {
      query = `
        SELECT 
          id,
          nome,
          email,
          usuario,
          role,
          telefone,
          cpf,
          data_nascimento
          /* endereco, - COMENTADO: coluna não existe */
          /* numero, - COMENTADO: coluna não existe */
          /* complemento, - COMENTADO: coluna não existe */
          /* bairro, - COMENTADO: coluna não existe */
          /* cidade, - COMENTADO: coluna não existe */
          /* estado, - COMENTADO: coluna não existe */
          /* cep - COMENTADO: coluna não existe */
        FROM usuarios 
        WHERE (email = ? OR usuario = ?) 
          AND senha = ? 
          AND role = ?
      `;
      params = [login, login, senha, role];
    } else {
      // CLIENTE
      query = `
        SELECT 
          id,
          nome,
          email,
          usuario,
          role,
          telefone,
          cpf,
          data_nascimento
          /* endereco, - COMENTADO: coluna não existe */
          /* numero, - COMENTADO: coluna não existe */
          /* complemento, - COMENTADO: coluna não existe */
          /* bairro, - COMENTADO: coluna não existe */
          /* cidade, - COMENTADO: coluna não existe */
          /* estado, - COMENTADO: coluna não existe */
          /* cep - COMENTADO: coluna não existe */
        FROM usuarios 
        WHERE (email = ? OR usuario = ?) 
          AND senha = ? 
          AND role = ?
      `;
      params = [login, login, senha, role];
    }

    const [rows] = await connection.query(query, params);
    await connection.end();

    const usuario = (rows as any[])[0];

    if (!usuario) {
      return NextResponse.json(
        { message: 'Usuário ou senha inválidos' },
        { status: 401 }
      );
    }

    // Remove a senha dos dados retornados
    const { senha: _, ...userData } = usuario;

    console.log('✅ Login realizado:', userData.email || userData.usuario);

    return NextResponse.json({
      success: true,
      ...userData,
      message: 'Login realizado com sucesso!'
    });

  } catch (error) {
    console.error('❌ Erro no login:', error);
    return NextResponse.json(
      { message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}