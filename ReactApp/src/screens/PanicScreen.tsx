import React, { useEffect } from 'react';
import {
    View, Text, TouchableOpacity,
    StyleSheet, Vibration
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';

function PanicScreen({ route, navigation }) {
    const { theme } = useTheme();
    const { destination } = route.params ?? {};

    // Gentle double pulse vibration when panic screen opens
    // so child knows the app responded
    useEffect(() => {
        Vibration.vibrate([0, 200, 100, 200]);
    }, []);

    function handleRestart() {
        Vibration.vibrate(100);
        // Reset to beginning — clears the whole navigation stack
        navigation.reset({
            index: 0,
            routes: [{ name: 'Home' }],
        });
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>

            {/* Calming header — not alarming */}
            <Text style={styles.emoji}>😊</Text>
            <Text style={[styles.title, { color: theme.primary }]}>
                It's okay to stop
            </Text>
            <Text style={[styles.message, { color: theme.subText }]}>
                You can wait here for a moment.{'\n'}
                There is no rush.
            </Text>

            {/* Show where they were going */}
            {destination && (
                <View style={[styles.destinationBox,
                    { backgroundColor: theme.cardBackground }]}>
                    <Text style={[styles.destinationLabel,
                        { color: theme.subText }]}>
                        You were going to
                    </Text>
                    <Text style={[styles.destinationName,
                        { color: theme.primary }]}>
                        {destination}
                    </Text>
                </View>
            )}

            {/* Option 1 — restart from beginning */}
            <TouchableOpacity
                style={[styles.restartButton, { backgroundColor: theme.primary }]}
                onPress={handleRestart}
            >
                <Text style={[styles.restartButtonText,
                    { color: theme.buttonText }]}>
                    🔄 Start Again from Beginning
                </Text>
            </TouchableOpacity>

            {/* Option 2 — go back one step */}
            <TouchableOpacity
                style={[styles.backButton,
                    { borderColor: theme.primary }]}
                onPress={() => {
                    Vibration.vibrate(100);
                    navigation.goBack();
                }}
            >
                <Text style={[styles.backButtonText,
                    { color: theme.primary }]}>
                    ← Go Back One Step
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
        fontSize: 72,
        marginBottom: 16,
    },
    title: {
        fontSize: 30,
        fontWeight: 'bold',
        marginBottom: 12,
        textAlign: 'center',
    },
    message: {
        fontSize: 18,
        textAlign: 'center',
        lineHeight: 28,
        marginBottom: 32,
    },
    destinationBox: {
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginBottom: 32,
        width: '100%',
    },
    destinationLabel: {
        fontSize: 14,
        marginBottom: 4,
    },
    destinationName: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    restartButton: {
        paddingVertical: 18,
        paddingHorizontal: 32,
        borderRadius: 14,
        width: '100%',
        alignItems: 'center',
        marginBottom: 14,
    },
    restartButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    backButton: {
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 14,
        width: '100%',
        alignItems: 'center',
        borderWidth: 2,
    },
    backButtonText: {
        fontSize: 18,
        fontWeight: '500',
    },
});

export default PanicScreen;