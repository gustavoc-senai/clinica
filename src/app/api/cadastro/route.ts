import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { nome, email, usuario, senha, telefone, dataNascimento, cpf } = await request.json();

    if (!nome || !email || !usuario || !senha) {
      return NextResponse.json(
        { message: 'Nome, email, usuário e senha são obrigatórios' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    const [emailExists] = await connection.query(
      'SELECT id FROM usuarios WHERE email = ?',
      [email]
    );

    if ((emailExists as any[]).length > 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Este e-mail já está cadastrado' },
        { status: 400 }
      );
    }

    const [userExists] = await connection.query(
      'SELECT id FROM usuarios WHERE usuario = ?',
      [usuario]
    );

    if ((userExists as any[]).length > 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Este nome de usuário já está em uso' },
        { status: 400 }
      );
    }

    const [result] = await connection.query(
      `INSERT INTO usuarios (nome, email, usuario, senha, telefone, data_nascimento, cpf, role) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 'CLIENTE')`,
      [nome, email, usuario, senha, telefone, dataNascimento, cpf]
    );

    const userId = (result as any).insertId;

    await connection.query(
      `INSERT INTO pacientes (usuario_id, nome_completo, email, telefone, data_nascimento, cpf) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, nome, email, telefone, dataNascimento, cpf]
    );

    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Cadastro realizado com sucesso!'
    });

  } catch (error) {
    console.error('Erro no cadastro:', error);
    return NextResponse.json(
      { message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}