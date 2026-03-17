import type { Knex } from 'knex';

type Transaction = {
    id: string;
    title: string;
    amount: number;
    created_at: string;
    session_id?: string;
};

declare module 'knex/types/tables' {
    interface Tables {
        transactions: Knex.CompositeTableType<
            Transaction,
            Partial<Omit<Transaction, 'created_at'>>,
            Partial<Omit<Transaction, 'id' | 'created_at'>>
        >;
    }
}

declare module 'knex/types/tables.js' {
    interface Tables {
        transactions: Knex.CompositeTableType<
            Transaction,
            Partial<Omit<Transaction, 'created_at'>>,
            Partial<Omit<Transaction, 'id' | 'created_at'>>
        >;
    }
}

export {};