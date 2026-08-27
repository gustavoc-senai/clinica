import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const especialidadeId = searchParams.get('especialidade');

    const connection = await getConnection();

    let query = `
      SELECT 
        m.id,
        m.nome_completo,
        m.crm,
        m.telefone,
        m.email,
        m.biografia,
        e.nome as especialidade,
        e.id as especialidade_id
      FROM medicos m
      JOIN especialidades e ON m.especialidade_id = e.id
      WHERE m.ativo = 1
    `;

    const params = [];

    if (especialidadeId) {
      query += ` AND m.especialidade_id = ?`;
      params.push(parseInt(especialidadeId));
    }

    query += ` ORDER BY m.nome_completo`;

    const [rows] = await connection.query(query, params);

    await connection.end();

    const data = rows as any[];
    
    const medicos = data.map(item => ({
      id: item.id,
      nome_completo: item.nome_completo || 'Médico',
      crm: item.crm || 'N/A',
      telefone: item.telefone || '(11) 99999-9999',
      email: item.email || 'medico@clinica.com',
      biografia: item.biografia || 'Especialista com ampla experiência na área.',
      especialidade: item.especialidade || 'Especialidade',
      especialidade_id: item.especialidade_id || 0
    }));

    return NextResponse.json(medicos);
  } catch (error) {
    console.error('Erro ao buscar médicos:', error);
    return NextResponse.json([]);
  }
}