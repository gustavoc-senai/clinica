// src/app/api/paciente/agendar/route.ts
import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('📥 Dados recebidos no agendamento:', body);

    // ACEITA AMBOS OS NOMES DE CAMPO (data OU data_consulta, hora OU hora_consulta)
    const { 
      medico_id, 
      especialidade_id, 
      paciente_id,
      // Aceita ambos os nomes
      data_consulta: dataConsultaFromBody,
      data: dataFromBody,
      hora_consulta: horaConsultaFromBody,
      hora: horaFromBody,
      motivo,
      convenio
    } = body;

    // Usa o primeiro que encontrar
    const data_consulta = dataConsultaFromBody || dataFromBody;
    const hora_consulta = horaConsultaFromBody || horaFromBody;

    // Validação detalhada
    const erros = [];
    
    if (!paciente_id) {
      erros.push('paciente_id é obrigatório');
    }
    if (!medico_id) {
      erros.push('medico_id é obrigatório');
    }
    if (!data_consulta) {
      erros.push('data_consulta é obrigatório (ou data)');
    }
    if (!hora_consulta) {
      erros.push('hora_consulta é obrigatório (ou hora)');
    }

    if (erros.length > 0) {
      console.log('❌ Erros de validação:', erros);
      return NextResponse.json(
        { 
          error: 'Campos obrigatórios faltando',
          detalhes: erros,
          recebido: body
        },
        { status: 400 }
      );
    }

    const connection = await getConnection();

    // Verifica se o paciente existe
    const [pacienteRows] = await connection.query(
      'SELECT id FROM pacientes WHERE id = ?',
      [paciente_id]
    );

    if ((pacienteRows as any[]).length === 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Paciente não encontrado. Faça login novamente.' },
        { status: 404 }
      );
    }

    // Verifica se o médico existe
    const [medicoRows] = await connection.query(
      'SELECT id FROM medicos WHERE id = ?',
      [medico_id]
    );

    if ((medicoRows as any[]).length === 0) {
      await connection.end();
      return NextResponse.json(
        { error: 'Médico não encontrado' },
        { status: 404 }
      );
    }

    // Busca a especialidade do médico se não foi enviada
    let especialidadeId = especialidade_id;
    if (!especialidadeId) {
      const [medicoEspecialidade] = await connection.query(
        'SELECT especialidade_id FROM medicos WHERE id = ?',
        [medico_id]
      );
      especialidadeId = (medicoEspecialidade as any[])[0]?.especialidade_id || 1;
    }

    // Insere a consulta
    const [result] = await connection.query(
      `INSERT INTO consultas 
        (paciente_id, medico_id, especialidade_id, data_consulta, hora_consulta, motivo, status) 
       VALUES (?, ?, ?, ?, ?, ?, 'AGENDADA')`,
      [paciente_id, medico_id, especialidadeId, data_consulta, hora_consulta, motivo || '']
    );

    await connection.end();

    console.log('✅ Consulta agendada com sucesso! ID:', (result as any).insertId);

    return NextResponse.json({
      success: true,
      message: 'Consulta agendada com sucesso!',
      id: (result as any).insertId
    });

  } catch (error) {
    console.error('❌ Erro ao agendar consulta:', error);
    return NextResponse.json(
      { 
        error: 'Erro ao agendar consulta',
        detalhe: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    );
  }
}