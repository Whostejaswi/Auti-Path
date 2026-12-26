import React, { useEffect } from 'react';
import {
    View, Text, TouchableOpacity,
    StyleSheet, Vibration
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';

function ArrivalScreen({ route, navigation }) {
    const { theme } = useTheme();
    const { destination } = route.params;

    // Celebration vibration on arrival
    useEffect(() => {
        Vibration.vibrate([0, 300, 150, 300, 150, 300]);
    }, []);

    return (
        <View style={[styles.container,
            { backgroundColor: theme.background }]}>
            <Text style={styles.emoji}>🎉</Text>
            <Text style={[styles.title,
                { color: theme.primary }]}>
                You arrived!
            </Text>
            <Text style={[styles.destination,
                { color: theme.text }]}>
                {destination}
            </Text>

            <TouchableOpacity
                style={[styles.button,
                    { backgroundColor: theme.primary }]}
                onPress={() => {
                    Vibration.vibrate(80);
                    navigation.reset({
                        index: 0,
                        routes: [{ name: 'Home' }],
                    });
                }}
            >
                <Text style={[styles.buttonText,
                    { color: theme.buttonText }]}>
                    🏠 Go back to Home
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
        padding: 32,
    },
    emoji: {
        fontSize: 80,
        marginBottom: 16,
    },
    title: {
        fontSize: 38,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    destination: {
        fontSize: 24,
        marginBottom: 48,
        fontWeight: '500',
    },
    button: {
        paddingVertical: 18,
        paddingHorizontal: 48,
        borderRadius: 14,
        width: '100%',
        alignItems: 'center',
    },
    buttonText: {
        fontSize: 19,
        fontWeight: 'bold',
    },
});

export default ArrivalScreen;