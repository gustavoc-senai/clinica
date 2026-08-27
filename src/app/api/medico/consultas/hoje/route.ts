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
      WHERE c.medico_id = ? AND c.data_consulta = CURDATE()
      ORDER BY c.hora_consulta
      `,
      [medicoId]
    );

    await connection.end();

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Erro ao buscar consultas de hoje:', error);
    return NextResponse.json([]);
  }
}