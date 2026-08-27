import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  try {
    // TODO: Pegar o ID do paciente autenticado
    const pacienteId = 1;

    const connection = await getConnection();

    const [rows] = await connection.query(
      `SELECT 
        e.id,
        e.nome_exame as nome,
        e.tipo,
        e.data_solicitacao as data_solicitacao,
        e.data_realizacao as data_realizacao,
        e.data_resultado as data_resultado,
        e.status,
        e.resultado,
        m.nome_completo as medico
      FROM exames e
      LEFT JOIN medicos m ON e.medico_id = m.id
      WHERE e.paciente_id = ?
      ORDER BY e.data_solicitacao DESC`,
      [pacienteId]
    );

    await connection.end();

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Erro ao buscar exames:', error);
    return NextResponse.json([]);
  }
}