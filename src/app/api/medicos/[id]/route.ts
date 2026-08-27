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
        m.id,
        m.nome_completo,
        m.crm,
        m.telefone,
        m.email,
        m.biografia,
        e.nome as especialidade,
        e.descricao as especialidade_descricao,
        e.cor
      FROM medicos m
      JOIN especialidades e ON m.especialidade_id = e.id
      WHERE m.id = ? AND m.ativo = 1`,
      [idNumber]
    );

    await connection.end();

    const medico = (rows as any[])[0];

    if (!medico) {
      return NextResponse.json(
        { error: 'Médico não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: medico.id,
      nome_completo: medico.nome_completo || 'Médico',
      crm: medico.crm || 'N/A',
      telefone: medico.telefone || '(11) 99999-9999',
      email: medico.email || 'medico@clinica.com',
      biografia: medico.biografia || 'Especialista com ampla experiência na área.',
      especialidade: medico.especialidade || 'Especialidade',
      especialidade_descricao: medico.especialidade_descricao || 'Descrição não disponível',
      cor: medico.cor || '#3b82f6'
    });
  } catch (error) {
    console.error('Erro ao buscar médico:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar médico' },
      { status: 500 }
    );
  }
}