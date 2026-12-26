import React, { useState } from 'react';
import {
    View, Text, TouchableOpacity,
    StyleSheet, Vibration, ScrollView
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';

// ─────────────────────────────────────────────
// DIRECTION MAP
// Every edge in the floor plan mapped to
// an arrow and a plain English instruction
// Format: DIRECTION_MAP["from"]["to"]
// ─────────────────────────────────────────────

const DIRECTION_MAP: Record<string, Record<string, { arrow: string; instruction: string }>> = {
    "Main Elevator": {
        "Shola":        { arrow: "↑", instruction: "Go straight — Shola is directly ahead of you" },
        "Waiting Area": { arrow: "→", instruction: "Turn right toward the Waiting Area" },
        "Stairs":       { arrow: "←", instruction: "Turn left toward the Stairs" },
    },
    "Stairs": {
        "Main Elevator": { arrow: "→", instruction: "Turn right back toward the Main Elevator" },
    },
    "Shola": {
        "Main Elevator": { arrow: "↓", instruction: "Walk back toward the Main Elevator" },
        "Veranda":       { arrow: "↑", instruction: "Walk around Shola and go straight toward the Veranda" },
    },
    "Veranda": {
        "Shola":         { arrow: "↓", instruction: "Walk back around the Veranda toward Shola" },
        "Long Corridor": { arrow: "↑", instruction: "Walk around the Veranda and go straight to reach the corridor" },
    },
    "Long Corridor": {
        "Veranda":      { arrow: "↓", instruction: "Walk back toward the Veranda" },
        "Munch Box":    { arrow: "←", instruction: "Turn left — walk straight down the corridor" },
        "KCLAS":        { arrow: "→", instruction: "Turn right — walk straight down the corridor" },
        "Waiting Area": { arrow: "→", instruction: "Turn right and walk straight toward the Waiting Area" },
    },
    "Waiting Area": {
        "Main Elevator": { arrow: "←", instruction: "Turn left and walk toward the Main Elevator" },
        "Lab 1":         { arrow: "↓", instruction: "Go straight down into the lab wing" },
        "KCLAS":         { arrow: "↑", instruction: "Go straight and turn left toward KCLAS" },
    },
    "Lab 1": {
        "Waiting Area": { arrow: "↑", instruction: "Walk back up to the Waiting Area" },
        "Lab 2":        { arrow: "↓", instruction: "Continue straight ahead to Lab 2" },
    },
    "Lab 2": {
        "Lab 1": { arrow: "↑", instruction: "Walk back to Lab 1" },
    },
    "Munch Box": {
        "Long Corridor": { arrow: "→", instruction: "Turn right back onto the corridor" },
    },
    "KCLAS": {
        "Long Corridor": { arrow: "←", instruction: "Turn left back onto the corridor" },
        "Waiting Area":  { arrow: "→", instruction: "Turn right and walk toward the Waiting Area" },
    },
};

// ─────────────────────────────────────────────
// LANDMARK HINTS
// Extra visual anchor shown as yellow box
// at specific tricky steps
// ─────────────────────────────────────────────

const LANDMARK_HINTS: Record<string, Record<string, string>> = {
    "Long Corridor": {
        "Munch Box": "👀 Look for the Ganesha statue on your left — Munch Box is just to its right",
    },
    "Veranda": {
        "Long Corridor": "👀 You will see the open balcony — walk around it to reach the corridor",
    },
    "Shola": {
        "Veranda": "👀 Walk around the Shola office space to reach the Veranda",
    },
    "Main Elevator": {
        "Shola": "👀 Shola is the office-like space directly in front of you as you exit the elevator",
    },
};

// ─────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────

function getDirection(from: string, to: string) {
    return DIRECTION_MAP[from]?.[to] ?? {
        arrow: "↑",
        instruction: "Continue ahead"
    };
}

function getLandmarkHint(from: string, to: string) {
    return LANDMARK_HINTS[from]?.[to] ?? null;
}

// ─────────────────────────────────────────────
// NAVIGATION SCREEN
// ─────────────────────────────────────────────

function NavigationScreen({ route, navigation }) {
    const { theme } = useTheme();
    const { path, distance, destination } = route.params;
    const [currentStep, setCurrentStep] = useState(0);

    const isLastStep = currentStep >= path.length - 1;
    const stepsRemaining = path.length - 1 - currentStep;
    const currentNode = path[currentStep];
    const nextNode = path[currentStep + 1] ?? null;
    const direction = nextNode ? getDirection(currentNode, nextNode) : null;
    const landmarkHint = nextNode ? getLandmarkHint(currentNode, nextNode) : null;

    // Progress percentage for the progress bar
    const progressPercent = path.length <= 1
        ? 100
        : (currentStep / (path.length - 1)) * 100;

    function handleNextStep() {
        Vibration.vibrate(100);
        if (!isLastStep) {
            setCurrentStep(currentStep + 1);
        } else {
            Vibration.vibrate([0, 300, 150, 300]);
            navigation.navigate('Arrival', { destination });
        }
    }

    function handlePanic() {
        Vibration.vibrate([0, 100, 100, 100, 100, 100]);
        navigation.navigate('Panic', { destination });
    }

    return (
        <ScrollView
            style={{ backgroundColor: theme.background }}
            contentContainerStyle={styles.container}
        >
            {/* ── Panic button ── */}
            <TouchableOpacity
                style={[styles.panicButton,
                    { backgroundColor: theme.alertAccent }]}
                onPress={handlePanic}
            >
                <Text style={styles.panicText}>🛑 Help</Text>
            </TouchableOpacity>

            {/* ── Destination label ── */}
            <Text style={[styles.destination, { color: theme.subText }]}>
                Going to: {destination}
            </Text>

            {/* ── Progress bar ── */}
            <View style={[styles.progressBarContainer,
                { backgroundColor: theme.cardBackground }]}>
                <View style={[
                    styles.progressBarFill,
                    { backgroundColor: theme.primary,
                      width: `${progressPercent}%` }
                ]}/>
            </View>
            <Text style={[styles.progressText, { color: theme.primary }]}>
                {stepsRemaining === 0
                    ? '🎯 You are here!'
                    : `${stepsRemaining} ${stepsRemaining === 1
                        ? 'step' : 'steps'} remaining`}
            </Text>

            {/* ── Big direction arrow ── */}
            {direction ? (
                <View style={[styles.arrowBox,
                    { backgroundColor: theme.primary }]}>
                    <Text style={styles.arrowSymbol}>
                        {direction.arrow}
                    </Text>
                </View>
            ) : (
                // Last step — show arrival indicator
                <View style={[styles.arrowBox,
                    { backgroundColor: theme.accent }]}>
                    <Text style={styles.arrowSymbol}>🎉</Text>
                </View>
            )}

            {/* ── Current location ── */}
            <View style={[styles.currentBox,
                { backgroundColor: theme.cardBackground }]}>
                <Text style={[styles.currentLabel, { color: theme.subText }]}>
                    You are at
                </Text>
                <Text style={[styles.currentLocation, { color: theme.text }]}>
                    {currentNode}
                </Text>
            </View>

            {/* ── Direction instruction ── */}
            {direction && (
                <View style={[styles.instructionBox,
                    { backgroundColor: theme.cardBackground }]}>
                    <Text style={[styles.instructionText,
                        { color: theme.primary }]}>
                        {direction.instruction}
                    </Text>
                </View>
            )}

            {/* ── Landmark hint ── */}
            {landmarkHint && (
                <View style={[styles.landmarkBox,
                    { backgroundColor: theme.cardBackground,
                      borderLeftColor: theme.accent }]}>
                    <Text style={[styles.landmarkText,
                        { color: theme.text }]}>
                        {landmarkHint}
                    </Text>
                </View>
            )}

            {/* ── Next stop ── */}
            {nextNode && (
                <View style={styles.nextBox}>
                    <Text style={[styles.nextLabel,
                        { color: theme.subText }]}>
                        Next stop
                    </Text>
                    <Text style={[styles.nextLocation,
                        { color: theme.primary }]}>
                        {nextNode}
                    </Text>
                </View>
            )}

            {/* ── Full route (small, bottom) ── */}
            <View style={[styles.routeBox,
                { backgroundColor: theme.cardBackground }]}>
                <Text style={[styles.routeLabel,
                    { color: theme.subText }]}>
                    Full route
                </Text>
                <Text style={[styles.route, { color: theme.subText }]}>
                    {path.join(' → ')}
                </Text>
                <Text style={[styles.routeDistance,
                    { color: theme.subText }]}>
                    Total distance: {distance}m
                </Text>
            </View>

            {/* ── Next step button ── */}
            <TouchableOpacity
                style={[styles.button, { backgroundColor: theme.primary }]}
                onPress={handleNextStep}
            >
                <Text style={[styles.buttonText,
                    { color: theme.buttonText }]}>
                    {isLastStep ? '🎉 I have arrived!' : 'Next Step →'}
                </Text>
            </TouchableOpacity>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 24,
        alignItems: 'center',
        paddingBottom: 40,
    },
    panicButton: {
        alignSelf: 'flex-end',
        paddingVertical: 10,
        paddingHorizontal: 18,
        borderRadius: 10,
        marginBottom: 8,
        marginTop: 8,
    },
    panicText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    destination: {
        fontSize: 15,
        marginBottom: 12,
    },
    progressBarContainer: {
        width: '100%',
        height: 10,
        borderRadius: 5,
        marginBottom: 6,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: 10,
        borderRadius: 5,
    },
    progressText: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 20,
    },
    arrowBox: {
        width: 150,
        height: 150,
        borderRadius: 75,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
    },
    arrowSymbol: {
        fontSize: 70,
        color: '#FFFFFF',
    },
    currentBox: {
        width: '100%',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginBottom: 12,
    },
    currentLabel: {
        fontSize: 13,
        marginBottom: 4,
    },
    currentLocation: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    instructionBox: {
        borderRadius: 12,
        padding: 16,
        width: '100%',
        marginBottom: 10,
        alignItems: 'center',
    },
    instructionText: {
        fontSize: 17,
        fontWeight: '600',
        textAlign: 'center',
        lineHeight: 26,
    },
    landmarkBox: {
        borderRadius: 12,
        padding: 14,
        width: '100%',
        marginBottom: 10,
        borderLeftWidth: 5,
    },
    landmarkText: {
        fontSize: 14,
        lineHeight: 22,
    },
    nextBox: {
        alignItems: 'center',
        marginBottom: 12,
    },
    nextLabel: {
        fontSize: 13,
    },
    nextLocation: {
        fontSize: 20,
        fontWeight: '600',
    },
    routeBox: {
        width: '100%',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
        marginTop: 4,
    },
    routeLabel: {
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 4,
    },
    route: {
        fontSize: 12,
        lineHeight: 18,
        marginBottom: 4,
    },
    routeDistance: {
        fontSize: 12,
    },
    button: {
        paddingVertical: 20,
        paddingHorizontal: 48,
        borderRadius: 14,
        width: '100%',
        alignItems: 'center',
    },
    buttonText: {
        fontSize: 20,
        fontWeight: 'bold',
    },
});

export default NavigationScreen;