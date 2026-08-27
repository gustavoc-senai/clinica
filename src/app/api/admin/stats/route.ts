import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  try {
    const connection = await getConnection();

    const [rows] = await connection.query(`
      SELECT 
        (SELECT COUNT(*) FROM pacientes WHERE ativo = 1) as totalPacientes,
        (SELECT COUNT(*) FROM medicos WHERE ativo = 1) as totalMedicos,
        (SELECT COUNT(*) FROM consultas) as totalConsultas,
        (SELECT COUNT(*) FROM consultas WHERE data_consulta = CURDATE()) as consultasHoje,
        (SELECT COUNT(*) FROM consultas WHERE status = 'REALIZADA') as consultasRealizadas,
        (SELECT COUNT(*) FROM pacientes WHERE ativo = 1) as pacientesAtivos,
        (SELECT COUNT(*) FROM consultas WHERE status IN ('AGENDADA', 'CONFIRMADA')) as consultasAgendadas
    `);

    await connection.end();

    const stats = (rows as any[])[0];
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return NextResponse.json({
      totalPacientes: 0,
      totalMedicos: 0,
      totalConsultas: 0,
      consultasHoje: 0,
      consultasRealizadas: 0,
      pacientesAtivos: 0,
      consultasAgendadas: 0
    });
  }
}