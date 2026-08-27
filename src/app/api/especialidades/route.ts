import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  try {
    const connection = await getConnection();

    const [rows] = await connection.query(`
      SELECT 
        e.id,
        e.nome,
        e.descricao,
        e.icon,
        e.cor,
        e.tempo_medio_consulta,
        e.ativo,
        COUNT(m.id) as medicos
      FROM especialidades e
      LEFT JOIN medicos m ON m.especialidade_id = e.id AND m.ativo = 1
      WHERE e.ativo = 1
      GROUP BY e.id
      ORDER BY e.nome
    `);

    await connection.end();

    const data = rows as any[];
    
    const especialidades = data.map(item => ({
      id: item.id,
      nome: item.nome || 'Especialidade',
      descricao: item.descricao || 'Descrição não disponível',
      icon: item.icon || '🏥',
      cor: item.cor || '#3b82f6',
      medicos: parseInt(item.medicos) || 0,
      tempo_medio_consulta: item.tempo_medio_consulta || 30,
      ativo: item.ativo === 1
    }));

    return NextResponse.json(especialidades);
  } catch (error) {
    console.error('Erro ao buscar especialidades:', error);
    return NextResponse.json([]);
  }
}