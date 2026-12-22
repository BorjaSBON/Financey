
import { useState } from 'react';
import { Modal, Pressable, View, StyleSheet } from 'react-native';

import { ThemeColors } from '@theme/colors';
import { useTheme } from '@theme/useTheme';

import { ThemedText } from '@ui/themed-text';

import { HelpIcon } from '@icons/help';
import { CloseIcon } from '@icons/close';

interface Props {
    // Variables
    title?: string;
    description: string;
}

export function InfoTooltip({ title = 'Información', description }: Props) {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);

    // Satus
    const [visible, setVisible] = useState(false);

    return (
        <>
            <Pressable onPress={ () => setVisible(true) } hitSlop={ 10 }>
                <HelpIcon size={ 16 } backgroundColor={ colors.iconBackgroundSecondary } iconColor={ colors.iconColor } />
            </Pressable>

            <Modal visible={ visible } transparent statusBarTranslucent animationType="fade" onRequestClose={ () => setVisible(false) }>
                <Pressable style={ styles.overlay } onPress={ () => setVisible(false) }>
                    <Pressable style={[ styles.popup, { backgroundColor: colors.backgroundSecondary } ]} onPress={ (event) => event.stopPropagation() }>
                        <View style={ styles.header }>
                            <ThemedText style={ styles.title } weight='medium'>{ title }</ThemedText>

                            <Pressable onPress={ () => setVisible(false) }>
                                <CloseIcon size={ 16 } backgroundColor={ colors.iconBackground } iconColor={ colors.iconColor } />
                            </Pressable>
                        </View>

                        <ThemedText style={ styles.description } weight='regular'>{ description }</ThemedText>
                    </Pressable>
                </Pressable>
            </Modal>
        </>
    );
}

const createStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        overlay: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colors.popupBackground,
            padding: 24,
        },

        popup: {
            width: '100%',
            maxWidth: 350,
            padding: 17.5,
            borderRadius: 10,
            gap: 10,
        },

        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },

        title: {
            fontSize: 14,
        },

        description: {
            fontSize: 12,
        },
    }
);
