import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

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
      WHERE c.data_consulta = CURDATE()
      ORDER BY c.hora_consulta
    `);

    await connection.end();
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Erro ao buscar consultas de hoje:', error);
    return NextResponse.json([]);
  }
}