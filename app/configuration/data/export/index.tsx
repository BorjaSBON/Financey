import { useState } from 'react';
import { StyleSheet, View, ScrollView, Keyboard } from 'react-native';
import { router } from 'expo-router';

import { Values } from '@constants/values';

import { ThemeColors } from '@theme/colors';
import { useTheme } from '@theme/useTheme';
import { useLanguage } from '@language/useLanguage';

import { ThemedText } from '@ui/themed-text';
import { ThemedInput } from '@ui/themed-input';
import { ThemedSelectInput } from '@ui/themed-select-input';
import { ThemedDateInput } from '@ui/themed-date-input';
import { ThemedButton } from '@ui/themed-button';

import { useCategories } from '@/src/hooks/useCategories';
import { useTransactions } from '@/src/hooks/useTransactions';
import { TransactionFilters } from '@/src/types/transaction';

import { exportDataToJson, exportDataToCsv } from '@/src/utils/exportData';

const ExportData = () => {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);

    // Traductions
    const { languages } = useLanguage();

    // Database
    const { getCategories } = useCategories();
    const { getTransactions } = useTransactions();

    // Error
    const [error, setError] = useState<String | null>(null);

    // Form data
    const [extension, setExtension] = useState('json');
    const [fileName, setFileName] = useState('');
    const [customDates, setCustomDates] = useState('false');
    const [dateMin, setDateMin] = useState<Date | null>(null);
    const [dateMax, setDateMax] = useState<Date | null>(null);

    const dropDownListExtension = [
        { label: 'JSON', value: 'json' },
        { label: 'CSV', value: 'csv' },
    ];

    const dropDownListCustomDates = [
        { label: languages['no'], value: 'false' },
        { label: languages['yes'], value: 'true' },
    ];

    // Export function
    const exportData = async () => {
        // Disable the keyboard
        Keyboard.dismiss();

        // Get the form data
        let parameters:TransactionFilters = {};

        // Date
        if (customDates === 'true') {
            if (dateMin) parameters.dateMin = dateMin.toISOString();
            if (dateMax) parameters.dateMax = dateMax.toISOString();

            if (dateMin && dateMax) {
                if (dateMin > dateMax) {
                    setError(languages['errorDates']);
                    return;
                }
            }
        }

        // Collect the data
        const categories = await getCategories();
        const transactions = await getTransactions(parameters);

        const data = {
            app: 'Financey',
            appVersion: 1,
            exportDate: new Date().toISOString(),
            data: {
                categories: categories,
                transactions: transactions,
            },
        };

        // Get the file name
        let finalFileName = fileName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60);

        if (extension === 'json') {
            await exportDataToJson(data, fileName === '' ? 'Financey_backup.json' : `${ finalFileName }.json`);
        } else if (extension === 'csv') {
            await exportDataToCsv(data, fileName === '' ? 'Financey_backup' : finalFileName);
        }

        router.back();
    }

    return (
        <View style={{ height: '100%', width: '100%' }}>
            <ScrollView style={ styles.container } keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
                <View style={ styles.sections }>
                    <View style={ styles.section }>
                        <ThemedText style={ styles.title } weight='medium'>{ languages['extension'] }</ThemedText>
                        <ThemedSelectInput data={ dropDownListExtension } value={ extension } onSelect={ (item) => { setExtension(item.value); } } />
                    </View>

                    <View style={ styles.section }>
                        <ThemedText style={ styles.title } weight='medium'>
                            { languages['fileName'] }
                            <ThemedText style={ styles.subtitle } weight='regular'> ({ languages['optional'] })</ThemedText>
                        </ThemedText>
                        <ThemedInput value={ fileName } placeholder={ languages['fileName'] } type="text" onChange={ setFileName } />
                    </View>

                    <View style={ styles.section }>
                        <ThemedText style={ styles.title } weight='medium'>{ languages['customDates'] }</ThemedText>
                        <ThemedSelectInput data={ dropDownListCustomDates } value={ customDates } onSelect={ (item) => { setCustomDates(item.value); } } />
                    </View>

                    { customDates === 'true' && 
                        <View style={ styles.section }>
                            <ThemedText style={ styles.title } weight='medium'>
                                { languages['dates'] }
                                <ThemedText style={ styles.subtitle } weight='regular'> ({ languages['startEnd'] })</ThemedText>
                            </ThemedText>
                            <View style={ styles.pairButtons }>
                                <ThemedDateInput value={ dateMin } onChange={ setDateMin } />
                                <ThemedDateInput value={ dateMax } minimumDate={ dateMin } onChange={ setDateMax } />
                            </View>
                        </View>
                    }

                    
                    { error && <ThemedText weight='light' style={ styles.error }>{ error }</ThemedText> }

                    <View style={ styles.export }>
                        <ThemedButton label={ languages['export'] } type='default' onPress={ exportData } />
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

export default ExportData;

const createStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        container: {
            flex: 1,
            width: '100%',
        },
        
        sections: {
            display: 'flex',
            flexDirection: 'column',
            rowGap: 15,
            paddingHorizontal: Values.paddingApp,
        },

        section: {
            display: 'flex',
            flexDirection: 'column',
            rowGap: Values.rowGapSection,
        },

        title: {
            fontSize: 13,
        },

        subtitle: {
            fontSize: 11,
        },

        pairButtons: {
            display: 'flex',
            flexDirection: 'row',
            columnGap: 8,
            position: 'relative',
            width: '49%',
        },

        export: {
            marginTop: 10,
            marginHorizontal: 'auto',
        },
        
        error: {
            textAlign: 'center',
            fontSize: 12,
            marginTop: 5,
            color: colors.negative,
        },
    }
);
