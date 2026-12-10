import { StyleSheet, Pressable, View } from 'react-native';

import { Values } from '@constants/values';

import { ThemeColors } from '@theme/colors';
import { useTheme } from '@theme/useTheme';
import { useLanguage } from '@language/useLanguage';

import { ThemedText } from '@ui/themed-text';

import { AddIcon } from '@icons/add';
import { FilterIcon } from '@icons/filter';
import { CategoriesIcon } from '@icons/categories';

interface CategoryProps {
    // Variables
    title: string;
    type: string;

    // Methods
    onPress?: () => void;
}

interface NewCategoryProp {
    // Methods
    onPress?: () => void;
}

export function CategoryElement({ title, type, onPress }: CategoryProps) {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);

    return (
        <Pressable 
            style={({ pressed }) => [
                styles.categoryElement,
                pressed ? { backgroundColor: colors.hoverElement } : { backgroundColor: 'transparent' },
            ]}
            onPress={ onPress }
        >
            <View style={ styles.name }>
                <View style={[ styles.color, type === 'expense' ? { backgroundColor: colors.negative } : { backgroundColor: colors.positive } ]} />
                <ThemedText style={ styles.title } weight='regular'>{ title }</ThemedText>
            </View>
        </Pressable>
    );
}

export function NewCategory({ onPress }: NewCategoryProp) {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);

    // Traductions
    const { languages } = useLanguage();
    
    return (
        <Pressable 
            style={({ pressed }) => [
                styles.actionElement,
                pressed ? { backgroundColor: colors.hoverElement } : { backgroundColor: 'transparent' },
            ]}
            onPress={ onPress }
        >
            <AddIcon size={ 20 } backgroundColor={ colors.iconColor } iconColor={ colors.iconBackground } />
            <ThemedText style={ styles.title } weight='regular'>{ languages['addNewCategory'] }</ThemedText>
        </Pressable>
    );
}

export function FilterCategories({ onPress }: NewCategoryProp) {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);
    
    // Traductions
    const { languages } = useLanguage();

    return (
        <Pressable 
            style={({ pressed }) => [
                styles.actionElement,
                pressed ? { backgroundColor: colors.hoverElement } : { backgroundColor: 'transparent' },
            ]}
            onPress={ onPress }
        >
            <FilterIcon size={ 20 } backgroundColor={ colors.iconColor } iconColor={ colors.iconBackground } />
            <ThemedText style={ styles.title } weight='regular'>{ languages['displayFilter'] }</ThemedText>
        </Pressable>
    );
}

export function DisplayCategories({ onPress }: NewCategoryProp) {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);
    
    // Traductions
    const { languages } = useLanguage();

    return (
        <Pressable 
            style={({ pressed }) => [
                styles.actionElement,
                pressed ? { backgroundColor: colors.hoverElement } : { backgroundColor: 'transparent' },
            ]}
            onPress={ onPress }
        >
            <CategoriesIcon size={ 20 } backgroundColor={ colors.iconBackground } iconColor={ colors.iconColor } />
            <ThemedText style={ styles.title } weight='regular'>{ languages['displayCategories'] }</ThemedText>
        </Pressable>
    );
}

const createStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        categoryElement: {
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            minHeight: 32,
            paddingVertical: 8,
            paddingHorizontal: Values.paddingElement,
        },

        actionElement: {
            flexDirection: 'row',
            alignItems: 'center',
            width: '100%',
            minHeight: 30,
            paddingVertical: 8,
            paddingHorizontal: 15,
            columnGap: 10,
        },

        name: {
            display: 'flex',
            flexDirection: 'row',
            columnGap: 10,
            alignItems: 'flex-start',
            verticalAlign: 'auto',
        },

        color: {
            width: 10,
            height: 10,
            borderRadius: 2,
            margin: 'auto',
        },

        title: {
            fontSize: 14,
        },
    }
);
