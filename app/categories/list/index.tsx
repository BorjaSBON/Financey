import { useState, useEffect, useCallback } from 'react';
import { FlatList, StyleSheet, View, ActivityIndicator } from 'react-native';
import { useFocusEffect, usePreventRemove, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Values } from '@constants/values';

import { ThemeColors } from '@theme/colors';
import { useTheme } from '@theme/useTheme';
import { useLanguage } from '@language/useLanguage';

import { ThemedText } from '@ui/themed-text';
import { ThemedSelectInput } from '@ui/themed-select-input';
import { ThemedButton } from '@ui/themed-button';

import TypeButtons from '@components/data/type-buttons';
import { CategoryElement, NewCategory, FilterCategories, DisplayCategories } from '@components/configuration/category-element';
import { EmptyElement } from '@components/common/empty-element';

import { useCategories } from '@/src/hooks/useCategories';
import { CategoriesFilters } from '@/src/types/category';

const Categories = () => {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);

    // Traductions
    const { languages } = useLanguage();

    // Database
    const { categories, getCategories, loadingCategories } = useCategories();

    // Content manager
    const [displayFilter, setDisplayFilter] = useState<boolean>(false);

    // Change the router previous page when filtering
    usePreventRemove(displayFilter, () => {
        setDisplayFilter(false);
    });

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

    // Filters
    const [order, setOrder] = useState('name_higher');
    const [budget, setBudget] = useState('');

    // Filters content
    const dropDownListOrder = [
        { label: languages['nameHigher'], value: 'name_higher' },
        { label: languages['nameLower'], value: 'name_lower' },
        { label: languages['creationDateNewer'], value: 'creation_date_new' },
        { label: languages['creationDateOlder'], value: 'creation_date_old' },
    ];

    const dropDownListBudget = [
        { label: languages['all'], value: '' },
        { label: languages['withBudget'], value: 'with' },
        { label: languages['withoutBudget'], value: 'without' },
    ];

    // Load the categories filtered
    useEffect(() => {
        const loadCategories = async () => {
            let parameters:CategoriesFilters = {};

            // Order by
            if (order === 'name_higher') {
                parameters.orderBy = 'name';
                parameters.order = 'ASC';
            } else if (order === 'name_lower') {
                parameters.orderBy = 'name';
                parameters.order = 'DESC';
            } else if (order === 'creation_date_new') {
                parameters.orderBy = 'creation_date';
                parameters.order = 'DESC';
            } else if (order === 'creation_date_old') {
                parameters.orderBy = 'creation_date';
                parameters.order = 'ASC';
            }
            
            // Budget
            if (budget !== '') parameters.budget = budget;

            // Get the transactions
            await getCategories(parameters);
        };

        loadCategories();
    }, [order, budget]);
    
    return (
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
            <View style={ styles.container }>
                <View style={ styles.sections }>
                    <TypeButtons expenseActive={ expenseActive } expenseOnPress={ () => { setExpenseActive(true); } } incomeOnPress={ () => { setExpenseActive(false); setBudget('') } } />

                    { displayFilter === false ? 
                        <>
                            <View style={ styles.section }>
                                <ThemedText style={ styles.title } weight='medium'>{ languages['filter'] }</ThemedText>
                                <View style={ styles.elements }>
                                    <FilterCategories onPress={ () => { setDisplayFilter(true); }} />
                                </View>
                            </View>
                                
                            <View style={ styles.section }>
                                <ThemedText style={ styles.title } weight='medium'>{ languages['newCategory'] }</ThemedText>
                                <View style={ styles.elements }>
                                    <NewCategory onPress={ () => { router.push({ pathname: '/categories/add', params: { categoryType: expenseActive ? 'expense' : 'income' } })} } />
                                </View>
                            </View>

                            <View style={[ styles.section, styles.transactionsSection ]}>
                                <ThemedText style={ styles.title } weight='medium'>{ languages['categories'] }</ThemedText>
                                <View style={ styles.elementsScroll }>
                                    {   loadingCategories ? 
                                        <ActivityIndicator /> : 
                                        categories_selected && categories_selected.length > 0 ?
                                            <FlatList
                                                data={ categories_selected }
                                                keyExtractor={ (item) => item.id.toString() }
                                                renderItem={({ item }) => {
                                                    return (<CategoryElement key={ item.name } title={ item.name } type={ item.type } onPress={ () => {
                                                        router.push({
                                                            pathname: '/categories/modify/[id]',
                                                            params: { id: item.id.toString() },
                                                        })
                                                    }} />)
                                                }}
                                            />:
                                            <EmptyElement title={ languages['noCategoriesFounded'] } />
                                    }
                                </View>
                            </View>
                        </>: 
                        <>
                            <View style={ styles.section }>
                                <ThemedText style={ styles.title } weight='medium'>{ languages['categories'] }</ThemedText>
                                <View style={ styles.elements }>
                                    <DisplayCategories onPress={ ()=>{ setDisplayFilter(false); }} />
                                </View>
                            </View>

                            <View style={ styles.section }>
                                <ThemedText style={ styles.title } weight='medium'>{ languages['orderBy'] }</ThemedText>
                                <ThemedSelectInput data={ dropDownListOrder } value={ order } onSelect={ (item) => { setOrder(item.value); } } />
                            </View>

                            { expenseActive === true &&
                                <View style={ styles.section }>
                                    <ThemedText style={ styles.title } weight='medium'>{ languages['budget'] }</ThemedText>
                                    <ThemedSelectInput data={ dropDownListBudget } value={ budget } onSelect={ (item) => { setBudget(item.value); } } />
                                </View>
                            }

                            <View style={ styles.button }>
                                <ThemedButton label={ languages['filterAction'] } type='default' onPress={ () => { setDisplayFilter(false); } } />
                            </View>
                        </>
                    }
                </View>
            </View>
        </SafeAreaView>
    );
};

export default Categories;

const createStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        container: {
            flex: 1,
            top: Values.topHeader,
            width: '100%',
            height: '100%',
            paddingBottom: Values.paddingBottom,
        },
            
        sections: {
            flex: 1,
            flexDirection: 'column',
            rowGap: 15,
            paddingHorizontal: Values.paddingApp,
        },

        section: {
            flexDirection: 'column',
            rowGap: Values.rowGapSection,
        },

        transactionsSection: {
            flex: 1,
            minHeight: 0,
        },

        title: {
            fontSize: 13,
        },

        elements: {
            backgroundColor: colors.backgroundSecondary,
            borderRadius: 10,
            overflow: 'hidden',
        },

        elementsScroll: {
            flex: 1,
            minHeight: 0,
            backgroundColor: colors.backgroundSecondary,
            borderRadius: 10,
            overflow: 'hidden',
        },

        button: {
            marginHorizontal: 'auto',
            marginTop: 10,
        },
    }
);
