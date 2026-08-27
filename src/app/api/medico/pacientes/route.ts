import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const medicoId = searchParams.get('medico_id');

    if (!medicoId) {
      return NextResponse.json(
        { error: 'ID do médico é obrigatório' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    const [rows] = await connection.query(
      `SELECT DISTINCT
        p.id,
        p.nome_completo,
        p.email,
        p.telefone,
        TIMESTAMPDIFF(YEAR, p.data_nascimento, CURDATE()) as idade,
        (SELECT MAX(data_consulta) FROM consultas WHERE paciente_id = p.id AND medico_id = ?) as ultima_consulta,
        'Ativo' as status
      FROM pacientes p
      JOIN consultas c ON c.paciente_id = p.id
      WHERE c.medico_id = ? AND p.ativo = 1
      ORDER BY p.nome_completo
      `,
      [medicoId, medicoId]
    );

    await connection.end();

    const pacientes = (rows as any[]).map(row => ({
      id: row.id,
      nome_completo: row.nome_completo,
      email: row.email,
      telefone: row.telefone,
      idade: row.idade || 0,
      ultima_consulta: row.ultima_consulta || 'N/A',
      status: row.status || 'Ativo'
    }));

    return NextResponse.json(pacientes);
  } catch (error) {
    console.error('Erro ao buscar pacientes:', error);
    return NextResponse.json([]);
  }
}

export async function POST(request: Request) {
  try {
    const { nome, email, telefone, data_nascimento, cpf, medico_id } = await request.json();

    if (!nome || !email || !medico_id) {
      return NextResponse.json(
        { message: 'Nome, e-mail e médico são obrigatórios' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    // Criar usuário
    const usuario = email.split('@')[0];
    const [userResult] = await connection.query(
      `INSERT INTO usuarios (nome, email, usuario, senha, role, telefone) 
       VALUES (?, ?, ?, '123456', 'CLIENTE', ?)`,
      [nome, email, usuario, telefone || null]
    );
    const usuarioId = (userResult as any).insertId;

    // Criar paciente
    const [result] = await connection.query(
      `INSERT INTO pacientes (usuario_id, nome_completo, email, telefone, data_nascimento, cpf, ativo) 
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [usuarioId, nome, email, telefone || null, data_nascimento || null, cpf || null]
    );

    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Paciente adicionado com sucesso!',
      id: (result as any).insertId
    });
  } catch (error) {
    console.error('Erro ao adicionar paciente:', error);
    return NextResponse.json(
      { message: 'Erro ao adicionar paciente' },
      { status: 500 }
    );
  }
}