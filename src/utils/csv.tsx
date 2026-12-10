export function convertToCSV<T extends Record<string, any>>(data: T[]): string {
    if (!data.length) return '';

    const headers = Object.keys(data[0]);

    const escapeValue = (value: any): string => {
        if (value === null || value === undefined) return '';

        const stringValue = String(value);

        return `"${ stringValue.replace(/"/g, '""') }"`;
    };

    const rows = data.map(item => headers.map(header => escapeValue(item[header])).join(';'));

    return [headers.join(';'), ...rows,].join('\n');
}