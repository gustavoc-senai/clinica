import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  try {
    // TODO: Pegar o ID do paciente autenticado
    const pacienteId = 1;

    const connection = await getConnection();

    const [rows] = await connection.query(
      `SELECT 
        p.id,
        p.data_registro as data,
        p.tipo,
        p.diagnostico,
        p.exames_solicitados,
        p.observacoes,
        m.nome_completo as medico
      FROM prontuarios p
      LEFT JOIN medicos m ON p.medico_id = m.id
      WHERE p.paciente_id = ?
      ORDER BY p.data_registro DESC`,
      [pacienteId]
    );

    await connection.end();

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Erro ao buscar prontuário:', error);
    return NextResponse.json([]);
  }
}