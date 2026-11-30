export type TransactionType = 'income' | 'expense';

export type Transaction = {
    id: number;
    type: TransactionType;
    amount: number;
    profileId: number;
    categoryId: number;
    categoryName: string;
    concept: string | null;
    date: string;
    createdAt: string;
    updatedAt: string;
};

export type CreateTransaction = {
    type: TransactionType;
    amount: number;
    profileId: number;
    categoryId: number;
    concept: string | null;
    date: string;
};

export type UpdateTransaction = {
    id: number,
    type: TransactionType;
    amount: number;
    categoryId: number;
    concept: string | null;
    date: string;
};

export type TransactionFilters = {
    type?: 'expense' | 'income';
    categoryId?: number;
    orderBy?: 'date' | 'amount';
    order?: 'ASC' | 'DESC';
    amountMin?: number;
    amountMax?: number;
    dateMin?: string;
    dateMax?: string;
}
