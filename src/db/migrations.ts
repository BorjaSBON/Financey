import { dbPromise } from './database';

export async function initializeDatabase() {
    const db = await dbPromise;

    // DROP TABLE IF EXISTS categories;
    // DROP TABLE IF EXISTS transactions;
    // DROP TABLE IF EXISTS profiles;
    // DROP TABLE IF EXISTS budget_alerts;

    await db.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            creation_date TEXT NOT NULL,
            last_action_date TEXT NOT NULL,
            last_action TEXT NOT NULL,
            number_actions INTEGER NOT NULL,
            number_transactions INTEGER NOT NULL,
            number_transactions_added INTEGER NOT NULL,
            number_transactions_modified INTEGER NOT NULL,
            number_transactions_deleted INTEGER NOT NULL,
            active INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
            budget INTEGER,
            profile_id INTEGER NOT NULL,

            FOREIGN KEY (profile_id)
                REFERENCES profiles(id)
        );

        CREATE INDEX IF NOT EXISTS idx_categories_profile
            ON categories(profile_id);

        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
            amount INTEGER NOT NULL,
            concept TEXT,
            profile_id INTEGER NOT NULL,
            category_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,

            FOREIGN KEY (category_id)
                REFERENCES categories(id),

            FOREIGN KEY (profile_id)
                REFERENCES profiles(id)
        );

        CREATE INDEX IF NOT EXISTS idx_transactions_profile
            ON transactions(profile_id);

        CREATE INDEX IF NOT EXISTS idx_transactions_date
            ON transactions(date);

        CREATE INDEX IF NOT EXISTS idx_transactions_category
            ON transactions(category_id);

        CREATE INDEX IF NOT EXISTS idx_transactions_type
            ON transactions(type);
        
        CREATE TABLE IF NOT EXISTS budget_alerts (
            category_id INTEGER NOT NULL,
            month TEXT NOT NULL,
            level TEXT NOT NULL,
            PRIMARY KEY (category_id, month, level)
        );
    `);

    const columnsCategories = await db.getAllAsync<{
        name: string;
    }>(`PRAGMA table_info(categories)`);

    const columnsTransactions = await db.getAllAsync<{
        name: string;
    }>(`PRAGMA table_info(transactions)`);

    const hasType = columnsCategories.some((column) => column.name === 'type');
    const hasBudget = columnsCategories.some((column) => column.name === 'budget');
    const hasConcept = columnsTransactions.some((column) => column.name === 'concept');

    if (!hasType) {
        await db.execAsync(`
            ALTER TABLE categories
            ADD COLUMN type TEXT NOT NULL DEFAULT 'expense';
        `);
    }

    if (!hasBudget) {
        await db.execAsync(`
            ALTER TABLE categories
            ADD COLUMN budget INTEGER;
        `);
    }

    if (!hasConcept) {
        await db.execAsync(`
            ALTER TABLE transactions
            ADD COLUMN concept TEXT;
        `);
    }
}
