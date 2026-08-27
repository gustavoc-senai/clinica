import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

// GET - Listar todos os pacientes
export async function GET() {
  try {
    const connection = await getConnection();

    const [rows] = await connection.query(`
      SELECT 
        id,
        nome_completo,
        email,
        telefone,
        cpf,
        endereco,
        cidade,
        estado,
        cep,
        data_nascimento,
        created_at as data_cadastro,
        ativo
      FROM pacientes
      ORDER BY nome_completo
    `);

    await connection.end();
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Erro ao buscar pacientes:', error);
    return NextResponse.json([]);
  }
}

// POST - Criar novo paciente
export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('📝 Dados recebidos:', body);

    const { nome, email, telefone, cpf, endereco, cidade, estado, cep } = body;

    // Validação
    if (!nome || !email) {
      return NextResponse.json(
        { message: 'Nome e e-mail são obrigatórios' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    // Verificar se email já existe
    const [emailExists] = await connection.query(
      'SELECT id FROM pacientes WHERE email = ?',
      [email]
    );

    if ((emailExists as any[]).length > 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Este e-mail já está cadastrado' },
        { status: 400 }
      );
    }

    // Verificar se CPF já existe
    if (cpf) {
      const [cpfExists] = await connection.query(
        'SELECT id FROM pacientes WHERE cpf = ?',
        [cpf]
      );

      if ((cpfExists as any[]).length > 0) {
        await connection.end();
        return NextResponse.json(
          { message: 'Este CPF já está cadastrado' },
          { status: 400 }
        );
      }
    }

    // =============================================
    // CORREÇÃO: Primeiro criar um usuário para o paciente
    // =============================================
    
    // Gerar um nome de usuário baseado no email
    const usuario = email.split('@')[0];
    
    // Verificar se o usuário já existe
    const [userExists] = await connection.query(
      'SELECT id FROM usuarios WHERE usuario = ?',
      [usuario]
    );

    let usuarioId;
    
    if ((userExists as any[]).length > 0) {
      // Se o usuário já existe, usar o ID existente
      usuarioId = (userExists as any[])[0].id;
    } else {
      // Criar novo usuário
      const [userResult] = await connection.query(
        `INSERT INTO usuarios (nome, email, usuario, senha, role, telefone) 
         VALUES (?, ?, ?, ?, 'CLIENTE', ?)`,
        [nome, email, usuario, '123456', telefone || null]
      );
      usuarioId = (userResult as any).insertId;
    }

    // Inserir paciente com o usuario_id
    const [result] = await connection.query(
      `INSERT INTO pacientes 
       (usuario_id, nome_completo, email, telefone, cpf, endereco, cidade, estado, cep, ativo) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [usuarioId, nome, email, telefone || null, cpf || null, endereco || null, cidade || null, estado || null, cep || null]
    );

    await connection.end();

    console.log('✅ Paciente cadastrado com sucesso! ID:', (result as any).insertId);

    return NextResponse.json({
      success: true,
      message: 'Paciente cadastrado com sucesso!',
      id: (result as any).insertId
    });
  } catch (error) {
    console.error('❌ Erro ao cadastrar paciente:', error);
    return NextResponse.json(
      { message: 'Erro ao cadastrar paciente: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

// PUT - Atualizar paciente
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, nome, email, telefone, cpf, endereco, cidade, estado, cep, ativo } = body;

    if (!id) {
      return NextResponse.json(
        { message: 'ID do paciente é obrigatório' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    // Verificar se paciente existe
    const [pacienteExists] = await connection.query(
      'SELECT id FROM pacientes WHERE id = ?',
      [id]
    );

    if ((pacienteExists as any[]).length === 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Paciente não encontrado' },
        { status: 404 }
      );
    }

    // Atualizar paciente
    await connection.query(
      `UPDATE pacientes 
       SET nome_completo = ?, email = ?, telefone = ?, cpf = ?, 
           endereco = ?, cidade = ?, estado = ?, cep = ?, ativo = ?
       WHERE id = ?`,
      [nome, email, telefone || null, cpf || null, endereco || null, cidade || null, estado || null, cep || null, ativo || 1, id]
    );

    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Paciente atualizado com sucesso!'
    });
  } catch (error) {
    console.error('Erro ao atualizar paciente:', error);
    return NextResponse.json(
      { message: 'Erro ao atualizar paciente' },
      { status: 500 }
    );
  }
}

// DELETE - Excluir paciente
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { message: 'ID do paciente é obrigatório' },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    // Verificar se paciente existe
    const [pacienteExists] = await connection.query(
      'SELECT id FROM pacientes WHERE id = ?',
      [id]
    );

    if ((pacienteExists as any[]).length === 0) {
      await connection.end();
      return NextResponse.json(
        { message: 'Paciente não encontrado' },
        { status: 404 }
      );
    }

    // Inativar paciente (não excluir permanentemente)
    await connection.query(
      'UPDATE pacientes SET ativo = 0 WHERE id = ?',
      [id]
    );

    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Paciente removido com sucesso!'
    });
  } catch (error) {
    console.error('Erro ao remover paciente:', error);
    return NextResponse.json(
      { message: 'Erro ao remover paciente' },
      { status: 500 }
    );
  }
}