// src/app/api/paciente/consultas/route.ts
import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET(request: Request) {
  let connection: any = null;
  
  try {
    const { searchParams } = new URL(request.url);
    const pacienteId = searchParams.get('paciente_id');

    if (!pacienteId) {
      return NextResponse.json(
        { error: 'ID do paciente é obrigatório' },
        { status: 400 }
      );
    }

    connection = await getConnection();

    // Primeiro, verifica a estrutura da tabela consultas
    try {
      const [columns] = await connection.query(`DESCRIBE consultas`);
      console.log(' Estrutura da tabela consultas:', columns);
      
      // Pega os nomes das colunas
      const colunas = (columns as any[]).map(col => col.Field);
      console.log(' Colunas disponíveis:', colunas);
      
      // Determina qual coluna de data usar
      let colunaData = 'data';
      let colunaHora = 'hora';
      
      if (colunas.includes('data_consulta')) {
        colunaData = 'data_consulta';
        colunaHora = 'hora_consulta';
      } else if (colunas.includes('data_hora')) {
        // Se for data_hora, usa DATE e TIME
        const queryComposta = `
          SELECT 
            c.id,
            u.nome as medico,
            e.nome as especialidade,
            DATE(c.data_hora) as data,
            TIME(c.data_hora) as hora,
            c.status as status,
            c.motivo as motivo
          FROM consultas c
          JOIN medicos m ON c.medico_id = m.id
          JOIN usuarios u ON m.usuario_id = u.id
          LEFT JOIN especialidades e ON m.especialidade_id = e.id
          WHERE c.paciente_id = ?
          ORDER BY c.data_hora DESC
        `;
        
        const [rows] = await connection.query(queryComposta, [pacienteId]);
        await connection.end();
        return NextResponse.json(rows);
      }
      
      // Query com os nomes encontrados
      const query = `
        SELECT 
          c.id,
          u.nome as medico,
          e.nome as especialidade,
          c.${colunaData} as data,
          c.${colunaHora} as hora,
          c.status as status,
          c.motivo as motivo
        FROM consultas c
        JOIN medicos m ON c.medico_id = m.id
        JOIN usuarios u ON m.usuario_id = u.id
        LEFT JOIN especialidades e ON m.especialidade_id = e.id
        WHERE c.paciente_id = ?
        ORDER BY c.${colunaData} DESC, c.${colunaHora} DESC
      `;

      const [rows] = await connection.query(query, [pacienteId]);
      await connection.end();

      return NextResponse.json(rows);
      
    } catch (err) {
      console.error(' Erro ao verificar estrutura da tabela:', err);
      
      // Se não conseguir verificar, tenta com nomes comuns
      try {
        // Tenta com data_consulta
        const query1 = `
          SELECT 
            c.id,
            u.nome as medico,
            e.nome as especialidade,
            c.data_consulta as data,
            c.hora_consulta as hora,
            c.status as status,
            c.motivo as motivo
          FROM consultas c
          JOIN medicos m ON c.medico_id = m.id
          JOIN usuarios u ON m.usuario_id = u.id
          LEFT JOIN especialidades e ON m.especialidade_id = e.id
          WHERE c.paciente_id = ?
          ORDER BY c.data_consulta DESC, c.hora_consulta DESC
        `;
        
        const [rows] = await connection.query(query1, [pacienteId]);
        await connection.end();
        return NextResponse.json(rows);
        
      } catch (err2) {
        // Tenta com data (sem underscore)
        try {
          const query2 = `
            SELECT 
              c.id,
              u.nome as medico,
              e.nome as especialidade,
              c.data as data,
              c.hora as hora,
              c.status as status,
              c.motivo as motivo
            FROM consultas c
            JOIN medicos m ON c.medico_id = m.id
            JOIN usuarios u ON m.usuario_id = u.id
            LEFT JOIN especialidades e ON m.especialidade_id = e.id
            WHERE c.paciente_id = ?
            ORDER BY c.data DESC, c.hora DESC
          `;
          
          const [rows] = await connection.query(query2, [pacienteId]);
          await connection.end();
          return NextResponse.json(rows);
          
        } catch (err3) {
          console.error(' Todas as tentativas falharam:', err3);
          throw err3;
        }
      }
    }

  } catch (error) {
    console.error(' Erro ao buscar consultas:', error);
    
    // Se a conexão ainda estiver aberta, fecha
    if (connection) {
      try {
        await connection.end();
      } catch (e) {
        console.error('Erro ao fechar conexão:', e);
      }
    }
    
    // Retorna erro amigável
    return NextResponse.json(
      { 
        error: 'Erro ao buscar consultas. Verifique a estrutura da tabela.',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    );
  }
}