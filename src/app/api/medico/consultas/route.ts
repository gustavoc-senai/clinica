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
      `SELECT 
        c.id,
        p.nome_completo as paciente,
        p.id as paciente_id,
        c.hora_consulta as horario,
        c.status,
        c.motivo,
        c.data_consulta as data
      FROM consultas c
      JOIN pacientes p ON c.paciente_id = p.id
      WHERE c.medico_id = ?
      ORDER BY c.data_consulta DESC, c.hora_consulta DESC
      `,
      [medicoId]
    );

    await connection.end();

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Erro ao buscar consultas:', error);
    return NextResponse.json([]);
  }
}

export async function POST(request: Request) {
  try {
    const { paciente_id, data, hora, motivo, medico_id } = await request.json();

    if (!paciente_id || !data || !hora || !medico_id) {
      return NextResponse.json(
        { message: 'Todos os campos são obrigatórios' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    // Buscar especialidade do médico
    const [medicoRows] = await connection.query(
      'SELECT especialidade_id FROM medicos WHERE id = ?',
      [medico_id]
    );
    const medico = (medicoRows as any[])[0];
    const especialidadeId = medico?.especialidade_id || 1;

    // Verificar se já existe consulta nesse horário
    const [existing] = await connection.query(
      `SELECT id FROM consultas 
       WHERE medico_id = ? AND data_consulta = ? AND hora_consulta = ? 
       AND status NOT IN ('CANCELADA', 'REALIZADA')`,
      [medico_id, data, hora]
    );

    if ((existing as any[]).length > 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Este horário já está ocupado' },
        { status: 409 }
      );
    }

    const [result] = await connection.query(
      `INSERT INTO consultas 
       (paciente_id, medico_id, especialidade_id, data_consulta, hora_consulta, status, motivo) 
       VALUES (?, ?, ?, ?, ?, 'AGENDADA', ?)`,
      [paciente_id, medico_id, especialidadeId, data, hora, motivo || '']
    );

    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Consulta agendada com sucesso!',
      id: (result as any).insertId
    });
  } catch (error) {
    console.error('Erro ao agendar consulta:', error);
    return NextResponse.json(
      { message: 'Erro ao agendar consulta' },
      { status: 500 }
    );
  }
}