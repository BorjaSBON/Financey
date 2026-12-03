import { useState } from 'react';
import { StyleSheet, View, ScrollView, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Values } from '@constants/values';

import { ThemeColors } from '@theme/colors';
import { useTheme } from '@theme/useTheme';
import { useLanguage } from '@language/useLanguage';

import { ThemedText } from '@ui/themed-text';
import { ThemedButton } from '@ui/themed-button';

import Input from '@components/common/input';
import TypeButtons from '@components/data/type-buttons';

import { useCategories } from '@/src/hooks/useCategories';
import { useProfiles } from '@/src/hooks/useProfiles';

const DataAdd = () => {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);

    // Traductions
    const { languages } = useLanguage();

    // Database
    const { createCategory, loadingCategories } = useCategories();
    const { modifyProfileLastAction, loadingProfiles } = useProfiles();

    // Type active
    const { categoryType } = useLocalSearchParams<{ categoryType: string }>();

    // Active type
    const [expenseActive, setExpenseActive] = useState(categoryType === 'income' ? false : true);

    // Category name
    const [name, setName] = useState('');

    // Budget amount
    const [budget, setBudget] = useState('');

    // Error
    const [error, setError] = useState<String | null>(null);

    // Add button
    async function addCategory() {
        if (!name) {
            setError(languages['errorInputs']);
            return;
        }

        setError(null);

        let budgetInCents:null | number = null;

        if (budget && expenseActive) {
            // Check if the budget value is a number
            if (isNaN(Number(budget.replace(',', '.')))) {
                setError(languages['errorAmount']);
                return;
            }

            // Check if the budget value is positive
            if (Number(budget.replace(',', '.')) <= 0) {
                setError(languages['errorPositiveAmount']);
                return;
            }

            // Convert the budget value to a valid number
            budgetInCents = Math.round(Number(budget.replace(',', '.')) * 100);
        }

        try {
            // Create the category
            await createCategory({ name: name, type: expenseActive ? 'expense' : 'income', budget: budgetInCents });

            // Modify profile
            await modifyProfileLastAction({ lastAction: 'createCategory' });

            router.back();
        } catch (err) {
            const error = err instanceof Error ? err : new Error(languages['errorCreateCategory']);
            setError(error.message);
        }
    };

    if (loadingCategories || loadingProfiles) {
        return <ActivityIndicator />;
    }

    return (
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
            <ScrollView style={ styles.container } keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
                <TypeButtons expenseActive={ expenseActive } expenseOnPress={ () => setExpenseActive(true) } incomeOnPress={ () => setExpenseActive(false) } />

                <View style={ styles.inputs }>
                    <Input name={ languages['name'] } type='text' placeholder={ languages['categoryPlaceholder'] } value={ name } onChangeText={ setName } />
                    { expenseActive && <Input name={ languages['budget'] } type='numeric' placeholder='0000.00' value={ budget } onChangeText={ setBudget } optional={ true } /> }
                </View>

                { error && <ThemedText weight='light' style={ styles.error }>{ error }</ThemedText> }

                <View style={ styles.add }>
                    <ThemedButton label={ languages['add'] } type='default' onPress={ addCategory } />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default DataAdd;

const createStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        container: {
            flex: 1,
            top: Values.topHeader,
            width: '100%',
            height: '100%',
            paddingBottom: Values.paddingBottom,
        },

        amountInput: {
            display: 'flex',
            flexDirection: 'row',
            columnGap: 0,
            marginHorizontal: 'auto',
            marginTop: 10,
        },

        amountValue: {
            fontSize: 28,
            color: colors.fontPrimary,
        },

        amountUnit: {
            fontSize: 16,
            marginVertical: 'auto',
            marginBottom: 14,
        },

        inputs: {
            display: 'flex',
            flexDirection: 'column',
            rowGap: 10,
            marginVertical: 10,
        },

        pairButtons: {
            display: 'flex',
            flexDirection: 'row',
            columnGap: 8,
            position: 'relative',
            width: '49%',
        },

        add: {
            marginTop: 15,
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
