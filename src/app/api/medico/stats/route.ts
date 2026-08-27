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
        (SELECT COUNT(*) FROM pacientes p 
         JOIN consultas c ON c.paciente_id = p.id 
         WHERE c.medico_id = ? AND p.ativo = 1) as totalPacientes,
        (SELECT COUNT(*) FROM consultas WHERE medico_id = ? AND data_consulta = CURDATE()) as consultasHoje,
        (SELECT COUNT(*) FROM consultas WHERE medico_id = ? AND MONTH(data_consulta) = MONTH(CURDATE())) as consultasMes,
        4.9 as avaliacao
      `,
      [medicoId, medicoId, medicoId]
    );

    await connection.end();

    const stats = (rows as any[])[0];
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return NextResponse.json({
      totalPacientes: 0,
      consultasHoje: 0,
      consultasMes: 0,
      avaliacao: 0
    });
  }
}