import { StyleSheet, View, ScrollView, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';

import { Values } from '@constants/values';

import { ThemeColors } from '@theme/colors';
import { useTheme } from '@theme/useTheme';
import { useLanguage } from '@language/useLanguage';

import { ThemedText } from '@ui/themed-text';

import { AccountElement, NewAccount } from '@components/configuration/account-element';

import { useProfiles } from '@/src/hooks/useProfiles';

const AccountInformation = () => {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);

    // Traductions
    const { languages } = useLanguage();

    // Get the profiles
    const { profiles, profile, loginById, logout, loadingProfiles } = useProfiles();

    if (loadingProfiles) {
        return <ActivityIndicator />;
    }

    return (
        <View style={{ height: '100%', width: '100%' }}>
            <View style={ styles.container }>
                <ScrollView>
                    <View style={ styles.sections }>
                        <View style={ styles.section }>
                            <ThemedText style={ styles.title } weight='medium'>{ languages['newAccount'] }</ThemedText>
                            <View style={ styles.elements }>
                                <NewAccount onPress={ async () => {
                                    await logout();
                                    router.push('/login');
                                } } />
                            </View>
                        </View>

                        <View style={ styles.section }>
                            <ThemedText style={ styles.title } weight='medium'>{ languages['activeAccount'] }</ThemedText>
                            <View style={ styles.elements }>
                                <AccountElement username={ profile?.username || languages['username'] } last_action_date={ profile?.last_action_date || 'DD/MM/YYYY' } active={ profile?.active || 0 } />
                            </View>
                        </View>
                        
                        { profiles.length > 1 &&
                            <View style={ styles.section }>
                                <ThemedText style={ styles.title } weight='medium'>{ languages['accounts'] }</ThemedText>
                                <View style={ styles.elements }>
                                    {
                                        profiles.map((profile) => ( 
                                            profile.active === 1 || 
                                            <AccountElement key={ profile.id.toString() } username={ profile?.username || languages['username'] } last_action_date={ profile?.last_action_date || 'DD/MM/YYYY' } active={ profile?.active || 0 } onPress={ async () => {
                                                await logout();
                                                await loginById(profile.id);
                                                router.push('/');
                                            } } />
                                        )) 
                                    }
                                </View>
                            </View>
                        }
                    </View>
                </ScrollView>
            </View>
        </View>
    );
}

export default AccountInformation;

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

        elements: {
            backgroundColor: colors.backgroundSecondary,
            borderRadius: 10,
            overflow: 'hidden',
            minHeight: 50,
        },
    }
);
