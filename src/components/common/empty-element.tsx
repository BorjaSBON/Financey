import { Pressable, StyleSheet } from 'react-native';

import { Values } from '@constants/values';

import { ThemeColors } from '@theme/colors';
import { useTheme } from '@theme/useTheme';

import { ThemedText } from '@ui/themed-text';

interface Props {
    // Variables
    title: string

    // Methods
    onPress?: () => void;
}

export function EmptyElement({ title, onPress }: Props) {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);

    return (
        <Pressable 
            style={({ pressed }) => [
                styles.container,
                pressed ? { backgroundColor: colors.hoverElement } : { backgroundColor: 'transparent' },
            ]}
            onPress={ onPress }
        >
            <ThemedText style={ styles.title } weight='medium'>{ title }</ThemedText>
        </Pressable>
    );
}

const createStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        container: {
            width: '100%',
            minHeight: 36,
            paddingHorizontal: Values.paddingElement,
            verticalAlign: 'middle',
            paddingVertical: 10,
        },
        
        title: {
            fontSize: 14,
        },
    }
);
