import sqlite3 from 'sqlite3';
import path from 'node:path';
import { open } from 'sqlite';

export const db = await (async () => {
    try {
        const connection = await open({
            filename: path.resolve('database', 'database.db'),
            driver: sqlite3.Database
        });

        console.log("Database connected successfully!");

        return connection;

    } catch (error) {
        console.error("SQLite connection failed:", error.message);
        throw error;
    }
})();