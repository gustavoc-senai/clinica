import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

// GET - Listar todas as consultas
export async function GET() {
  try {
    const connection = await getConnection();

    const [rows] = await connection.query(`
      SELECT 
        c.id,
        p.nome_completo as paciente,
        p.id as paciente_id,
        m.nome_completo as medico,
        m.id as medico_id,
        e.nome as especialidade,
        e.id as especialidade_id,
        c.data_consulta as data,
        c.hora_consulta as hora,
        c.status,
        c.motivo
      FROM consultas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN medicos m ON c.medico_id = m.id
      JOIN especialidades e ON c.especialidade_id = e.id
      ORDER BY c.data_consulta DESC, c.hora_consulta DESC
    `);

    await connection.end();
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Erro ao buscar consultas:', error);
    return NextResponse.json([]);
  }
}

// POST - Criar nova consulta
export async function POST(request: Request) {
  try {
    const { paciente_id, medico_id, especialidade_id, data, hora, status, motivo } = await request.json();

    if (!paciente_id || !medico_id || !especialidade_id || !data || !hora) {
      return NextResponse.json(
        { message: 'Todos os campos são obrigatórios' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    // Verificar se paciente existe
    const [pacienteExists] = await connection.query(
      'SELECT id FROM pacientes WHERE id = ? AND ativo = 1',
      [paciente_id]
    );

    if ((pacienteExists as any[]).length === 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Paciente não encontrado' },
        { status: 404 }
      );
    }

    // Verificar se médico existe
    const [medicoExists] = await connection.query(
      'SELECT id FROM medicos WHERE id = ? AND ativo = 1',
      [medico_id]
    );

    if ((medicoExists as any[]).length === 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Médico não encontrado' },
        { status: 404 }
      );
    }

    // Verificar se já existe consulta nesse horário
    const [existingConsulta] = await connection.query(
      `SELECT id FROM consultas 
       WHERE medico_id = ? AND data_consulta = ? AND hora_consulta = ? 
       AND status NOT IN ('CANCELADA', 'REALIZADA')`,
      [medico_id, data, hora]
    );

    if ((existingConsulta as any[]).length > 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Este horário já está ocupado' },
        { status: 409 }
      );
    }

    // Inserir consulta
    const [result] = await connection.query(
      `INSERT INTO consultas 
       (paciente_id, medico_id, especialidade_id, data_consulta, hora_consulta, status, motivo) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [paciente_id, medico_id, especialidade_id, data, hora, status || 'AGENDADA', motivo || '']
    );

    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Consulta cadastrada com sucesso!',
      id: (result as any).insertId
    });
  } catch (error) {
    console.error('Erro ao cadastrar consulta:', error);
    return NextResponse.json(
      { message: 'Erro ao cadastrar consulta' },
      { status: 500 }
    );
  }
}