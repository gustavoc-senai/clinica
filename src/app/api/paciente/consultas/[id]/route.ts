import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const consultaId = parseInt(id);
    
    if (isNaN(consultaId)) {
      return NextResponse.json(
        { message: 'ID inválido' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    const [rows] = await connection.query(
      `SELECT 
        c.id,
        c.data_consulta as data,
        c.hora_consulta as hora,
        c.status,
        c.motivo,
        c.observacoes,
        m.nome_completo as medico,
        e.nome as especialidade,
        p.nome_completo as paciente
      FROM consultas c
      JOIN medicos m ON c.medico_id = m.id
      JOIN especialidades e ON c.especialidade_id = e.id
      JOIN pacientes p ON c.paciente_id = p.id
      WHERE c.id = ?`,
      [consultaId]
    );

    await connection.end();

    const consulta = (rows as any[])[0];

    if (!consulta) {
      return NextResponse.json(
        { message: 'Consulta não encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json(consulta);
  } catch (error) {
    console.error('Erro ao buscar consulta:', error);
    return NextResponse.json(
      { message: 'Erro ao buscar consulta' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const consultaId = parseInt(id);
    
    if (isNaN(consultaId)) {
      return NextResponse.json(
        { message: 'ID inválido' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    // Verificar se a consulta existe
    const [existing] = await connection.query(
      'SELECT id, status FROM consultas WHERE id = ?',
      [consultaId]
    );

    const consulta = (existing as any[])[0];

    if (!consulta) {
      await connection.end();
      return NextResponse.json(
        { message: 'Consulta não encontrada' },
        { status: 404 }
      );
    }

    // Verificar se pode cancelar
    if (consulta.status === 'REALIZADA' || consulta.status === 'CANCELADA') {
      await connection.end();
      return NextResponse.json(
        { message: 'Não é possível cancelar uma consulta já realizada ou cancelada' },
        { status: 400 }
      );
    }

    // Cancelar a consulta
    await connection.query(
      'UPDATE consultas SET status = "CANCELADA" WHERE id = ?',
      [consultaId]
    );

    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Consulta cancelada com sucesso!'
    });
  } catch (error) {
    console.error('Erro ao cancelar consulta:', error);
    return NextResponse.json(
      { message: 'Erro ao cancelar consulta' },
      { status: 500 }
    );
  }
}