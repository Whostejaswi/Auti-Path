import React from 'react';
import {
    View, Text, TouchableOpacity,
    StyleSheet, Vibration
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';

function HomeScreen({ navigation }) {
    const { theme } = useTheme();

    return (
        <View style={[styles.container,
            { backgroundColor: theme.background }]}>

            {/* Settings button top right */}
            <TouchableOpacity
                style={styles.settingsButton}
                onPress={() => {
                    Vibration.vibrate(80);
                    navigation.navigate('Settings');
                }}
            >
                <Text style={[styles.settingsIcon,
                    { color: theme.primary }]}>⚙️</Text>
            </TouchableOpacity>

            <Text style={[styles.title, { color: theme.primary }]}>
                AutiPath
            </Text>
            <Text style={[styles.subtitle, { color: theme.subText }]}>
                Indoor Navigation for Everyone
            </Text>

            <TouchableOpacity
                style={[styles.button, { backgroundColor: theme.primary }]}
                onPress={() => {
                    Vibration.vibrate(80);
                    navigation.navigate('Scan');
                }}
            >
                <Text style={[styles.buttonText,
                    { color: theme.buttonText }]}>
                    🗺️ Start Navigation
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
    },
    settingsButton: {
        position: 'absolute',
        top: 48,
        right: 24,
        padding: 8,
    },
    settingsIcon: {
        fontSize: 28,
    },
    title: {
        fontSize: 42,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 17,
        marginBottom: 56,
        textAlign: 'center',
    },
    button: {
        paddingVertical: 20,
        paddingHorizontal: 56,
        borderRadius: 16,
    },
    buttonText: {
        fontSize: 20,
        fontWeight: 'bold',
    },
});

export default HomeScreen;