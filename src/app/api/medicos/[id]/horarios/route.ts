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
        dia_semana, 
        hora_inicio, 
        hora_fim,
        ativo
       FROM horarios_medicos 
       WHERE medico_id = ? AND ativo = 1
       ORDER BY 
         FIELD(dia_semana, 'SEGUNDA', 'TERCA', 'QUARTA', 'QUINTA', 'SEXTA', 'SABADO', 'DOMINGO'),
         hora_inicio`,
      [idNumber]
    );

    await connection.end();

    const data = rows as any[];
    
    const horarios = data.map(item => ({
      id: item.id,
      dia_semana: item.dia_semana || 'SEGUNDA',
      hora_inicio: item.hora_inicio || '08:00',
      hora_fim: item.hora_fim || '18:00',
      ativo: item.ativo === 1
    }));

    return NextResponse.json(horarios);
  } catch (error) {
    console.error('Erro ao buscar horários:', error);
    return NextResponse.json([]);
  }
}