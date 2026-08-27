import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Aguardar a resolução do params
    const { id } = await params;
    const idNumber = parseInt(id);
    
    if (isNaN(idNumber)) {
      return NextResponse.json(
        { error: 'ID inválido' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    const [rows] = await connection.query(
      `SELECT 
        id,
        nome,
        descricao,
        icon,
        cor,
        tempo_medio_consulta
      FROM especialidades
      WHERE id = ? AND ativo = 1`,
      [idNumber]
    );

    await connection.end();

    const especialidade = (rows as any[])[0];

    if (!especialidade) {
      return NextResponse.json(
        { error: 'Especialidade não encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: especialidade.id,
      nome: especialidade.nome || 'Especialidade',
      descricao: especialidade.descricao || 'Descrição não disponível',
      icon: especialidade.icon || '🏥',
      cor: especialidade.cor || '#3b82f6',
      tempo_medio_consulta: especialidade.tempo_medio_consulta || 30
    });
  } catch (error) {
    console.error('Erro ao buscar especialidade:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar especialidade' },
      { status: 500 }
    );
  }
}