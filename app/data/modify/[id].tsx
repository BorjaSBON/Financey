import { useCallback, useState, useEffect } from 'react';
import { StyleSheet, View, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import { useFocusEffect, usePreventRemove, router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Values } from '@constants/values';

import { ThemeColors } from '@theme/colors';
import { useTheme } from '@theme/useTheme';
import { useLanguage } from '@language/useLanguage';
import { useCurrency } from '@currency/useCurrency';

import { checkBudgetAfterTransaction } from '@services/budgetAlerts';

import { ThemedText } from '@ui/themed-text';
import { ThemedButton } from '@ui/themed-button';

import Input from '@components/common/input';
import TypeButtons from '@components/data/type-buttons';
import DeleteElement from '@components/common/delete-element';
import InformationElement from '@components/configuration/information-element';

import { useTransactions } from '@/src/hooks/useTransactions';
import { useCategories } from '@/src/hooks/useCategories';
import { useProfiles } from '@/src/hooks/useProfiles';

const DataModify = () => {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);
    
    // Traductions
    const { languages } = useLanguage();
    
    // Currency
    const { currencyInfo } = useCurrency();
    
    // Database
    const { transaction, getTransaction, modifyTransaction, removeTransaction, loadingTransactions } = useTransactions();
    const { categories, getCategories, loadingCategories } = useCategories();
    const { modifyProfileDataModified, modifyProfileDataDeleted } = useProfiles();

    // Load the transaction
    const { id } = useLocalSearchParams<{ id: string }>();

    useEffect(() => {
        const loadTransaction = async () => {
            await getTransaction(Number(id));
        };

        loadTransaction();
    }, [id]);

    // Load the categories
    useFocusEffect(
        useCallback(() => {
            const loadCategories = async () => {
                await getCategories();
            };

            loadCategories();
        }, [])
    );

    // Active type
    const [expenseActive, setExpenseActive] = useState(true);
    let categories_selected = categories.filter(item => item.type === (expenseActive ? 'expense' : 'income'));
    let categories_formatted = categories_selected.map((item) => {
        return {
            value: item.name.toLowerCase(),
            label: item.name,
        };
    });

    // Page control
    const [displayModifyData, setDisplayModifyData] = useState(false);

    // Change the router previous page when modifying
    usePreventRemove(displayModifyData, () => {
        setDisplayModifyData(false);
    });

    // Function to display the date
    function formatDate(date: string) {
        return (new Date(date)).toLocaleDateString(languages['dateFormat'], { month: 'long', day: '2-digit', year: 'numeric' });
    }

    // Transaction data
    const [selectValue, setSelectValue] = useState('');
    const [amount, setAmount] = useState('');
    const [concept, setConcept] = useState('');
    const [date, setDate] = useState<Date | null>(null);

    // Delete popup
    const [deleteElementPopup, setDeleteElementPopup] = useState(false);

    // Error
    const [error, setError] = useState<String | null>(null);

    // Load transaction data into the form
    useEffect(() => {
        if (!transaction) return;

        setAmount(String(transaction.amount / 100));
        if (transaction.concept) setConcept(transaction.concept);
        else setConcept('');
        setDate(new Date(transaction.date));
        setSelectValue(transaction.categoryName.toLowerCase());
        setExpenseActive(transaction.type === 'expense');
    }, [transaction, displayModifyData]);

    // MODIFY TRANSACTION ACTION
    async function modifyTransactionAction() {
        // Check if the inputs are filled
        if (!amount || !selectValue || !date) {
            setError(languages['errorInputs']);
            return;
        }

        setError(null);

        // Check if the amount value is a number
        if (isNaN(Number(amount.replace(',', '.')))) {
            setError(languages['errorAmount']);
            return;
        }

        // Check if the amount value is positive
        if (Number(amount.replace(',', '.')) <= 0) {
            setError(languages['errorPositiveAmount']);
            return;
        }

        // Convert the amount value to a valid number
        const amountInCents = Math.round(Number(amount.replace(',', '.')) * 100);

        // Modify transaction
        await modifyTransaction({
            id: Number(id),
            type: expenseActive ? 'expense' : 'income',
            amount: amountInCents,
            categoryId: categories_selected.find(item => item.name.toLowerCase() === selectValue)?.id || 1,
            concept: concept != '' ? concept : null,
            date: date.toISOString(),
        });

        // Modify profile
        await modifyProfileDataModified();

        // Check budget limit
        await checkBudgetAfterTransaction(
            categories_selected.find(item => item.name.toLowerCase() === selectValue)?.id || 1,
            { title: languages['exceededTitle'], message: languages['exceededMessage']},
            { title: languages['warningTitle'], message: languages['warningMessage']},
        );

        // Return to the prevous page
        setDisplayModifyData(false);
        router.back();
    };

    // DELETE TRANSACTION ACTION
    async function deleteTransactionAction() {
        // Hide the popup
        setDeleteElementPopup(false);

        // Remove the transaction
        await removeTransaction(transaction?.id || 0);

        // Modify the profile
        await modifyProfileDataDeleted();

        // Check budget limit
        await checkBudgetAfterTransaction(
            categories_selected.find(item => item.name.toLowerCase() === selectValue)?.id || 1,
            { title: languages['exceededTitle'], message: languages['exceededMessage']},
            { title: languages['warningTitle'], message: languages['warningMessage']},
        );

        // Return to the prevous page
        setDisplayModifyData(false);
        router.back();
    }

    // Check if the data is loaded
    if (loadingTransactions || loadingCategories) {
        return <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}><ActivityIndicator /></SafeAreaView>;
    }
    
    return (
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
            <View style={{ height: '100%', width: '100%' }}>
                <ScrollView style={ styles.container } keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
                    { displayModifyData == false ?
                        <View style={ styles.sections }>
                            <TypeButtons expenseActive={ expenseActive } />
                            
                            <ThemedText style={[ styles.amountInput, styles.amountValue, { marginTop: 5, paddingLeft: 3.75, letterSpacing: 0 } ]}>
                                { amount }
                                <ThemedText style={ styles.amountUnit } weight='regular'> { currencyInfo.symbol }</ThemedText>
                            </ThemedText>

                            <View style={ styles.section }>
                                <ThemedText style={ styles.title } weight='medium'>{ languages['data'] }</ThemedText>
                                <View style={ styles.elements }>
                                    <InformationElement title={ languages['category'] } data={ transaction?.categoryName ?? '' } />
                                    { transaction?.concept &&
                                        <InformationElement title={ languages['concept'] } data={ transaction.concept } />
                                    }
                                    <InformationElement title={ languages['date'] } data={ formatDate(transaction?.date ?? Date.now().toString()) } />
                                </View>
                            </View>

                            <View style={[ styles.buttons, { marginTop: 20 } ]}>
                                <ThemedButton label={ languages['delete'] } type='delete' onPress={ () => setDeleteElementPopup(true) } />
                                <ThemedButton label={ languages['modify'] } type='default' onPress={ () => setDisplayModifyData(true) }/>
                                <ThemedButton label={ languages['goBack'] } type='default' onPress={ () => { router.back() } }/>
                            </View>
                        </View>:
                        <View>
                            <TypeButtons expenseActive={ expenseActive } expenseOnPress={ () => { setExpenseActive(true); } } incomeOnPress={ () => { setExpenseActive(false); } } />

                            <View style={ styles.amountInput}>
                                <View>
                                    <TextInput
                                        style={ styles.amountValue }
                                        value={ amount }
                                        placeholder="0000.00"
                                        onChangeText={ setAmount }
                                        inputMode="decimal"
                                        autoComplete="off"
                                        placeholderTextColor={ colors.fontSecondary }
                                        underlineColorAndroid="transparent"
                                    />
                                    <View style={ styles.amountUnderline } />
                                </View>

                                <ThemedText style={ styles.amountUnit } weight="regular"> { currencyInfo.symbol }</ThemedText>
                            </View>

                            <View style={ styles.inputs }>
                                <Input name={ languages['category'] } type='select' addButton params={{ categoryType: expenseActive ? 'expense' : 'income' }} selectData={ categories_formatted } selectValue={ selectValue } onSelect={ (item) => { setSelectValue(item.value); }} />
                                <Input name={ languages['concept'] } type='text' optional={ true } value={ concept } placeholder={ languages['concept'] } onChangeText={ setConcept } />
                                <Input name={ languages['date'] } type='date' dateValue={ date } onChange={ setDate } />
                            </View>

                            { error && <ThemedText weight='light' style={ styles.error }>{ error }</ThemedText> }

                            <View style={ styles.buttons }>
                                <ThemedButton label={ languages['delete'] } type='delete' onPress={ () => setDeleteElementPopup(true) } />
                                <ThemedButton label={ languages['save'] } type='default' onPress={ modifyTransactionAction }/>
                                <ThemedButton label={ languages['cancel'] } type='default' onPress={ () => setDisplayModifyData(false) }/>
                            </View>
                        </View>
                    }
                </ScrollView>

                <DeleteElement active={ deleteElementPopup } title={ languages['deleteTransactionText'] } titleButton='delete' isConfiguration={ false } deleteAction={ deleteTransactionAction } cancelAction={ () => setDeleteElementPopup(false) } />
            </View>
        </SafeAreaView>
    );
};

export default DataModify;

const createStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        container: {
            flex: 1,
            top: Values.topHeader,
            width: '100%',
            paddingBottom: Values.paddingBottom,
        },

        amountInput: {
            display: 'flex',
            flexDirection: 'row',
            columnGap: 0,
            marginHorizontal: 'auto',
            marginTop: 20,
            marginBottom: 0,
            alignItems: 'baseline',
        },

        amountValue: {
            fontSize: 34,
            color: colors.fontPrimary,
            fontFamily: 'MontserratMedium',
            includeFontPadding: false,
            paddingVertical: 0,
            paddingHorizontal: 0,
        },

        amountUnit: {
            fontSize: 20,
            marginVertical: 'auto',
            marginBottom: 14,
        },

        amountUnderline: {
            height: 1,
            marginHorizontal: 3,
            backgroundColor: colors.fontSecondary,
            marginTop: -2,
        },

        inputs: {
            display: 'flex',
            flexDirection: 'column',
            rowGap: 10,
            marginVertical: 10,
        },

        buttons: {
            display: 'flex',
            flexDirection: 'column',
            rowGap: 10,
            marginTop: 25,
            marginHorizontal: 'auto',
        },
        
        error: {
            textAlign: 'center',
            fontSize: 12,
            marginTop: 5,
            color: colors.negative,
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

        elements: {
            backgroundColor: colors.backgroundSecondary,
            borderRadius: 10,
            overflow: 'hidden',
        },
    }
);
