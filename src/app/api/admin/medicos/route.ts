import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

// GET - Listar todos os médicos
export async function GET() {
  try {
    const connection = await getConnection();

    const [rows] = await connection.query(`
      SELECT 
        m.id,
        m.nome_completo,
        m.crm,
        m.telefone,
        m.email,
        m.biografia,
        e.nome as especialidade,
        e.id as especialidade_id,
        (SELECT COUNT(*) FROM consultas WHERE medico_id = m.id) as pacientes,
        m.ativo
      FROM medicos m
      JOIN especialidades e ON m.especialidade_id = e.id
      ORDER BY m.nome_completo
    `);

    await connection.end();
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Erro ao buscar médicos:', error);
    return NextResponse.json([]);
  }
}

// POST - Criar novo médico
export async function POST(request: Request) {
  try {
    const { nome, crm, especialidade_id, telefone, email, biografia } = await request.json();

    if (!nome || !crm || !especialidade_id) {
      return NextResponse.json(
        { message: 'Nome, CRM e especialidade são obrigatórios' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    // Verificar se CRM já existe
    const [crmExists] = await connection.query(
      'SELECT id FROM medicos WHERE crm = ?',
      [crm]
    );

    if ((crmExists as any[]).length > 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Este CRM já está cadastrado' },
        { status: 400 }
      );
    }

    // Inserir médico
    const [result] = await connection.query(
      `INSERT INTO medicos (nome_completo, crm, especialidade_id, telefone, email, biografia, ativo) 
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [nome, crm, especialidade_id, telefone || null, email || null, biografia || null]
    );

    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Médico cadastrado com sucesso!',
      id: (result as any).insertId
    });
  } catch (error) {
    console.error('Erro ao cadastrar médico:', error);
    return NextResponse.json(
      { message: 'Erro ao cadastrar médico' },
      { status: 500 }
    );
  }
}

// =============================================
// PUT - Atualizar médico existente (ADICIONADO)
// =============================================
export async function PUT(request: Request) {
  try {
    const { id, nome, crm, especialidade_id, telefone, email, biografia, ativo } = await request.json();

    // Validação
    if (!id) {
      return NextResponse.json(
        { message: 'ID do médico é obrigatório' },
        { status: 400 }
      );
    }

    if (!nome || !crm || !especialidade_id) {
      return NextResponse.json(
        { message: 'Nome, CRM e especialidade são obrigatórios' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    // Verificar se o médico existe
    const [medicoExists] = await connection.query(
      'SELECT id FROM medicos WHERE id = ?',
      [id]
    );

    if ((medicoExists as any[]).length === 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Médico não encontrado' },
        { status: 404 }
      );
    }

    // Verificar se CRM já existe para outro médico
    const [crmExists] = await connection.query(
      'SELECT id FROM medicos WHERE crm = ? AND id != ?',
      [crm, id]
    );

    if ((crmExists as any[]).length > 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Este CRM já está cadastrado para outro médico' },
        { status: 400 }
      );
    }

    // Atualizar médico
    const [result] = await connection.query(
      `UPDATE medicos 
       SET 
         nome_completo = ?,
         crm = ?,
         especialidade_id = ?,
         telefone = ?,
         email = ?,
         biografia = ?,
         ativo = ?
       WHERE id = ?`,
      [nome, crm, especialidade_id, telefone || null, email || null, biografia || null, ativo !== undefined ? (ativo ? 1 : 0) : 1, id]
    );

    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Médico atualizado com sucesso!',
      id: id
    });
  } catch (error) {
    console.error('Erro ao atualizar médico:', error);
    return NextResponse.json(
      { message: 'Erro ao atualizar médico' },
      { status: 500 }
    );
  }
}

// =============================================
// DELETE - Remover médico (ADICIONADO)
// =============================================
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { message: 'ID do médico é obrigatório' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    // Verificar se o médico existe
    const [medicoExists] = await connection.query(
      'SELECT id FROM medicos WHERE id = ?',
      [id]
    );

    if ((medicoExists as any[]).length === 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Médico não encontrado' },
        { status: 404 }
      );
    }

    // Verificar se o médico tem consultas
    const [consultas] = await connection.query(
      'SELECT COUNT(*) as total FROM consultas WHERE medico_id = ?',
      [id]
    );

    if ((consultas as any[])[0].total > 0) {
      // Se tiver consultas, apenas inativar
      await connection.query(
        'UPDATE medicos SET ativo = 0 WHERE id = ?',
        [id]
      );
      await connection.end();
      return NextResponse.json({
        success: true,
        message: 'Médico inativado pois possui consultas vinculadas'
      });
    }

    // Se não tiver consultas, pode excluir
    await connection.query(
      'DELETE FROM medicos WHERE id = ?',
      [id]
    );

    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Médico removido com sucesso!'
    });
  } catch (error) {
    console.error('Erro ao remover médico:', error);
    return NextResponse.json(
      { message: 'Erro ao remover médico' },
      { status: 500 }
    );
  }
}