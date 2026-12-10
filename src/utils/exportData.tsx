import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

import { convertToCSV } from './csv';

interface Props {
    app: string;
    appVersion: number;
    exportDate: string;
    data: {
        categories: any[];
        transactions: any[];
    };
}

export async function exportDataToJson(data: Props, fileName: string='Financey_backup.json') {
    try {
        if (data === undefined || data === null || Object.keys(data).length === 0) return;

        // Convert to JSON string
        const json = JSON.stringify(data, null, 4);

        // Android
        if (Platform.OS === 'android') {
            // Request permission to access the directory
            const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

            if (!permissions.granted) return;

            // Create the file in the selected directory
            const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(permissions.directoryUri, fileName, 'application/json');

            // Write the JSON data to the file
            await FileSystem.writeAsStringAsync(fileUri, json, { encoding: FileSystem.EncodingType.UTF8 });

            return;
        }

        // iOS
        const fileUri = FileSystem.documentDirectory + fileName;

        await FileSystem.writeAsStringAsync(fileUri, json, { encoding: FileSystem.EncodingType.UTF8 });

        await Sharing.shareAsync(fileUri);
    } catch (error) {
        console.error('Error exporting JSON data:', error);
        throw error;
    }
}

export async function exportDataToCsv(data: Props, fileName: string='Financey_backup') {
    try {
        if (!data || !data.data) return;

        const categoriesCSV = '\uFEFF' + convertToCSV(data.data.categories);
        const transactionsCSV = '\uFEFF' + convertToCSV(data.data.transactions);

        const categoriesFileName = `${ fileName }_categories.csv`;
        const transactionsFileName = `${ fileName }_transactions.csv`;

        // Android
        if (Platform.OS === 'android') {
            // Request permission to access the directory
            const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
            if (!permissions.granted) return;

            // Create file for categories
            const categoriesUri = await FileSystem.StorageAccessFramework.createFileAsync(
                permissions.directoryUri,
                categoriesFileName,
                'text/csv'
            );

            await FileSystem.writeAsStringAsync(
                categoriesUri,
                categoriesCSV,
                { encoding: FileSystem.EncodingType.UTF8 }
            );

            // Create file for transactions
            const transactionsUri = await FileSystem.StorageAccessFramework.createFileAsync(
                permissions.directoryUri,
                transactionsFileName,
                'text/csv'
            );

            await FileSystem.writeAsStringAsync(
                transactionsUri,
                transactionsCSV,
                { encoding: FileSystem.EncodingType.UTF8 }
            );

            return;
        }

        // iOS
        const categoriesUri = FileSystem.documentDirectory + categoriesFileName;
        const transactionsUri = FileSystem.documentDirectory + transactionsFileName;

        await FileSystem.writeAsStringAsync(
            categoriesUri,
            categoriesCSV,
            { encoding: FileSystem.EncodingType.UTF8 }
        );

        await FileSystem.writeAsStringAsync(
            transactionsUri,
            transactionsCSV,
            { encoding: FileSystem.EncodingType.UTF8 }
        );

        await Sharing.shareAsync(categoriesUri, {
            mimeType: 'text/csv',
            dialogTitle: 'Exportar categorías',
            UTI: 'public.comma-separated-values-text',
        });

        await Sharing.shareAsync(transactionsUri, {
            mimeType: 'text/csv',
            dialogTitle: 'Exportar transacciones',
            UTI: 'public.comma-separated-values-text',
        });
    } catch (error) {
        console.error('Error exporting CSV data:', error);
        throw error;
    }
}