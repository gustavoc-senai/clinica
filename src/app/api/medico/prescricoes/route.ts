// src/app/api/medico/prescricoes/route.ts
import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

// GET - Buscar prescrições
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

    // Primeiro, verifica se a tabela existe
    try {
      const [tables] = await connection.query(
        `SHOW TABLES LIKE 'prescricoes'`
      );
      
      if ((tables as any[]).length === 0) {
        // Tabela não existe, retorna array vazio
        await connection.end();
        return NextResponse.json({ 
          success: true, 
          data: [], 
          message: 'Nenhuma prescrição cadastrada ainda' 
        });
      }

      const [rows] = await connection.query(
        `SELECT 
          p.id,
          pac.nome_completo as paciente,
          pac.id as paciente_id,
          p.data_prescricao as data,
          p.medicamentos,
          p.orientacoes,
          'Ativa' as status
        FROM prescricoes p
        JOIN pacientes pac ON p.paciente_id = pac.id
        WHERE p.medico_id = ?
        ORDER BY p.data_prescricao DESC
        `,
        [medicoId]
      );

      await connection.end();

      return NextResponse.json({ 
        success: true, 
        data: rows,
        message: 'Prescrições carregadas com sucesso'
      });
    } catch (err) {
      await connection.end();
      // Se a tabela não existe, retorna array vazio
      return NextResponse.json({ 
        success: true, 
        data: [], 
        message: 'Nenhuma prescrição cadastrada ainda' 
      });
    }

  } catch (error) {
    console.error('Erro ao buscar prescrições:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Erro ao buscar prescrições',
        data: [] 
      },
      { status: 500 }
    );
  }
}

// POST - Criar nova prescrição
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { paciente_id, medicamentos, orientacoes, observacoes, medico_id } = body;

    if (!paciente_id || !medicamentos || !medico_id) {
      return NextResponse.json(
        { 
          success: false,
          message: 'Paciente, medicamentos e médico são obrigatórios' 
        },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    // Verifica se a tabela existe
    try {
      const [tables] = await connection.query(
        `SHOW TABLES LIKE 'prescricoes'`
      );
      
      if ((tables as any[]).length === 0) {
        // Tabela não existe, cria a tabela
        await connection.query(`
          CREATE TABLE IF NOT EXISTS prescricoes (
            id INT AUTO_INCREMENT PRIMARY KEY,
            paciente_id INT NOT NULL,
            medico_id INT NOT NULL,
            data_prescricao DATE NOT NULL,
            medicamentos TEXT NOT NULL,
            orientacoes TEXT,
            observacoes TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
            FOREIGN KEY (medico_id) REFERENCES medicos(id)
          )
        `);
      }
    } catch (err) {
      console.warn('Erro ao verificar/criar tabela:', err);
    }

    // Insere a prescrição
    const [result] = await connection.query(
      `INSERT INTO prescricoes 
        (paciente_id, medico_id, data_prescricao, medicamentos, orientacoes, observacoes) 
       VALUES (?, ?, CURDATE(), ?, ?, ?)`,
      [paciente_id, medico_id, medicamentos, orientacoes || '', observacoes || '']
    );

    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Prescrição criada com sucesso!',
      id: (result as any).insertId
    });

  } catch (error) {
    console.error('❌ Erro ao criar prescrição:', error);
    
    // Verifica se é erro de tabela
    if (error instanceof Error && error.message.includes('Table')) {
      return NextResponse.json(
        { 
          success: false,
          message: 'Tabela de prescrições não encontrada. Execute a migração do banco de dados.',
          error: error.message
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        success: false,
        message: 'Erro ao criar prescrição',
        error: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    );
  }
}