import { useRef, useState } from 'react';
import { View, Pressable, FlatList, StyleSheet, Modal } from 'react-native';

import { ThemeColors } from '@theme/colors';
import { useTheme } from '@theme/useTheme';
import { useLanguage } from '@language/useLanguage';

import { ThemedText } from '@ui/themed-text';

import MoreIcon from '@assets/more.svg';

type DropdownItem = {
    label: string;
    value: string;
    type?: string;
};

interface DropdownProps {
    // Variables
    data: DropdownItem[];
    value: string;
    maxHeight?: number;

    // Methods
    onSelect: (item: DropdownItem) => void;
}

export function ThemedSelectInput({ data, value, maxHeight=390, onSelect }: DropdownProps) {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);
    
    // Traductions
    const { languages } = useLanguage();

    // Data
    const [open, setOpen] = useState(false);

    const [dropdownPosition, setDropdownPosition] = useState({
        x: 0,
        y: 0,
        width: 0,
    });

    const selectRef = useRef<View>(null);

    const selectedItem = data.find(item => item.value === value);

    const openDropdown = () => {
        selectRef.current?.measureInWindow(
            (x, y, width, height) => {
                setDropdownPosition({
                    x,
                    y: y + height + 5,
                    width,
                });

                setOpen(true);
            }
        );
    };

    const closeDropdown = () => {
        setOpen(false);
    };

    const handleSelect = (item: DropdownItem) => {
        onSelect(item);
        closeDropdown();
    };

    return (
        <View>
            <View style={ styles.container }>
                <Pressable ref={ selectRef } style={ styles.select } onPress={ openDropdown }>
                    <View style={ styles.selectedOptionBox }>
                        { selectedItem && selectedItem.type && 
                            <View style={[ styles.color, selectedItem.type === 'expense' ? { backgroundColor: colors.negative } : { backgroundColor: colors.positive } ]} />
                        }
                        <ThemedText style={[ styles.selectedText, !selectedItem?.label && { color: colors.inputFontPlaceholder } ]} weight='regular'>{ selectedItem?.label ?? languages['select'] }</ThemedText>
                    </View>
                    <MoreIcon style={ open ? styles.iconOpen : styles.iconClose } color={ colors.iconBackground } />
                </Pressable>
            </View>

            <Modal
                visible={ open }
                transparent
                animationType="none"
                onRequestClose={ closeDropdown }
            >
                <View style={ styles.modalContainer }>
                    <Pressable style={ StyleSheet.absoluteFill } onPress={ closeDropdown } />

                    <View
                        style={[
                            styles.dropdown,
                            {
                                top: dropdownPosition.y,
                                left: dropdownPosition.x,
                                width: dropdownPosition.width,
                                maxHeight: maxHeight,
                            },
                        ]}
                    >
                        <FlatList
                            data={ data }
                            keyExtractor={ item => item.value }
                            showsVerticalScrollIndicator
                            keyboardShouldPersistTaps="handled"
                            renderItem={({ item }) => (
                                <Pressable 
                                    style={({ pressed }) => [
                                        styles.option,
                                        (pressed && item.value != value) ? { backgroundColor: colors.inputSelected } : { backgroundColor: 'transparent' },
                                        item.value === value && styles.selectedOption,
                                    ]}
                                    onPress={ () => handleSelect(item) }
                                    key={ item.value }
                                >
                                    { item.type &&
                                        <View style={[ styles.color, item.type === 'expense' ? { backgroundColor: colors.negative } : { backgroundColor: colors.positive } ]} />
                                    }
                                    <ThemedText style={[ styles.optionText, item.value === value && styles.selectedOptionText ]} weight='regular'>{ item.label }</ThemedText>
                                </Pressable>
                            )}
                        />
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const createStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        container: {
            width: '100%',
        },

        select: {
            height: 36,
            width: '100%',
            paddingLeft: 15,
            paddingRight: 10,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',

            backgroundColor: colors.inputBackground,
            borderRadius: 12,
        },

        selectedText: {
            fontSize: 12,
            color: colors.inputFont,
        },

        selectedOptionBox: {
            display: 'flex',
            flexDirection: 'row',
            columnGap: 10,
        },

        modalContainer: {
            flex: 1,
        },

        dropdown: {
            position: 'absolute',
            backgroundColor: colors.inputBackgroundDropdown,
            borderWidth: 1,
            borderColor: colors.inputBorderDropdown,
            borderRadius: 12,
            elevation: 10,

            shadowColor: colors.inputBackgroundDropdown,
            shadowOffset: {
                width: 0,
                height: 4,
            },
            shadowOpacity: 0.15,
            shadowRadius: 8,
            overflow: 'hidden'
        },

        option: {
            display: 'flex',
            flexDirection: 'row',
            columnGap: 10,
            height: 32,
            paddingHorizontal: 15,
            justifyContent: 'flex-start',
            alignContent: 'center',
        },

        selectedOption: {
            backgroundColor: colors.inputBackground,
        },
        
        color: {
            width: 10,
            height: 10,
            borderRadius: 2,
            marginVertical: 'auto',
        },

        optionText: {
            fontSize: 11,
            color: colors.inputFontPlaceholder,
            textAlignVertical: 'center',
        },

        selectedOptionText: {
            color: colors.inputFont,
        },
        
        iconOpen: {
            transform: [{ scale: 0.45 }, { rotate: '270deg' }],
            right: 0,
        },
        
        iconClose: {
            transform: [{ scale: 0.45 }, { rotate: '90deg' }],
        },
    }
);