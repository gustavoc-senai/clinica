// lib/db.ts
import mysql from 'mysql2/promise';

// Configuração do banco de dados
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '12345678',
    database: process.env.DB_NAME || 'clinica_saude',
    port: parseInt(process.env.DB_PORT || '3306'),
};

// Função para criar conexão
export async function getConnection() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        return connection;
    } catch (error) {
        console.error('Erro ao conectar ao banco:', error);
        throw error;
    }
}

// Função para executar queries
export async function executeQuery(query: string, params: any[] = []) {
    const connection = await getConnection();
    try {
        const [rows] = await connection.execute(query, params);
        return rows;
    } finally {
        await connection.end();
    }
}