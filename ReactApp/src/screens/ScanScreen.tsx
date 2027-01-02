import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Vibration,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import {
  useBarcodeScannerOutput,
  type TargetBarcodeFormat,
} from 'react-native-vision-camera-barcode-scanner';
import { useTheme } from '../theme/ThemeContext';

// QR codes must encode JSON like: {"location":"Main Elevator"}
const VALID_LOCATIONS = [
  'Main Elevator',
  'Shola',
  'Veranda',
  'Long Corridor',
  'Munch Box',
  'KCLAS',
  'Waiting Area',
  'Lab 1',
  'Lab 2',
  'Stairs',
];

// Outside the component: the scanner hook creates a new native scanner
// whenever this array's identity changes
const QR_FORMATS: TargetBarcodeFormat[] = ['qr-code'];

function readLocation(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const location = JSON.parse(value).location;
    return VALID_LOCATIONS.includes(location) ? location : null;
  } catch (e) {
    return null;
  }
}

function ScanScreen({ route, navigation }) {
  const { theme } = useTheme();
  const isFocused = useIsFocused();
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const [showManual, setShowManual] = useState(false);
  const [unknownCode, setUnknownCode] = useState(false);
  const handled = useRef(false);

  useEffect(() => {
    if (!hasPermission) requestPermission();
  }, [hasPermission, requestPermission]);

  // Allow a new scan each time the screen comes back into view
  useEffect(() => {
    if (isFocused) {
      handled.current = false;
      setUnknownCode(false);
    }
  }, [isFocused]);

  function goToDestination(location: string) {
    handled.current = true;
    if (route.params?.forNavigation) {
      // Mid-walk scan: no buzz, because it may be a wrong turn
      navigation.popTo(
        'Navigation',
        { scanned: location, scanId: Date.now() },
        { merge: true },
      );
      return;
    }
    Vibration.vibrate(80);
    navigation.navigate('SelectDestination', { startingPoint: location });
  }

  const scanner = useBarcodeScannerOutput({
    barcodeFormats: QR_FORMATS,
    onBarcodeScanned: codes => {
      if (handled.current || codes.length === 0) return;
      const location = readLocation(codes[0].rawValue);
      if (location) {
        goToDestination(location);
      } else {
        setUnknownCode(true);
      }
    },
    onError: e => console.log('QR scan error:', e),
  });

  // ── Manual selection ──
  if (showManual || !hasPermission || !device) {
    const cameraMissing = hasPermission && !device;
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.title, { color: theme.primary }]}>
          Where are you now?
        </Text>
        <Text style={[styles.message, { color: theme.subText }]}>
          {cameraMissing ? 'Camera not available. ' : ''}
          Select your current location
        </Text>
        <ScrollView style={styles.list}>
          {VALID_LOCATIONS.map(location => (
            <TouchableOpacity
              key={location}
              style={[
                styles.locationCard,
                { backgroundColor: theme.cardBackground },
              ]}
              onPress={() => goToDestination(location)}
            >
              <Text style={[styles.locationText, { color: theme.text }]}>
                {location}
              </Text>
              <Text style={{ color: theme.primary, fontSize: 20 }}>→</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {!hasPermission && (
          <TouchableOpacity
            style={[styles.secondaryButton, { borderColor: theme.primary }]}
            onPress={requestPermission}
          >
            <Text
              style={[styles.secondaryButtonText, { color: theme.primary }]}
            >
              📷 Allow Camera to Scan
            </Text>
          </TouchableOpacity>
        )}

        {hasPermission && device && (
          <TouchableOpacity
            style={[styles.secondaryButton, { borderColor: theme.primary }]}
            onPress={() => setShowManual(false)}
          >
            <Text
              style={[styles.secondaryButtonText, { color: theme.primary }]}
            >
              📷 Use Camera Instead
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // ── Camera / QR scan ──
  return (
    <View style={styles.cameraContainer}>
      <Camera
        style={styles.camera}
        device={device}
        isActive={isFocused}
        outputs={[scanner]}
      />

      <View style={styles.overlay}>
        <View
          style={[
            styles.instructionBox,
            { backgroundColor: theme.primary + 'DD' },
          ]}
        >
          <Text style={styles.instructionText}>
            {unknownCode
              ? 'This code is not a location. Try another one.'
              : '📷 Point camera at the QR code on the wall'}
          </Text>
        </View>

        <View style={styles.scanFrame}>
          <View
            style={[
              styles.corner,
              styles.topLeft,
              { borderColor: theme.accent },
            ]}
          />
          <View
            style={[
              styles.corner,
              styles.topRight,
              { borderColor: theme.accent },
            ]}
          />
          <View
            style={[
              styles.corner,
              styles.bottomLeft,
              { borderColor: theme.accent },
            ]}
          />
          <View
            style={[
              styles.corner,
              styles.bottomRight,
              { borderColor: theme.accent },
            ]}
          />
        </View>

        <View style={styles.bottomButtons}>
          <TouchableOpacity
            style={[
              styles.manualButton,
              { backgroundColor: theme.primary + 'EE' },
            ]}
            onPress={() => setShowManual(true)}
          >
            <Text style={styles.manualButtonText}>
              🔍 Select Manually Instead
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  secondaryButton: {
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    borderWidth: 2,
    marginTop: 12,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  list: {
    width: '100%',
    flex: 1,
  },
  locationCard: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 18,
    fontWeight: '500',
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
  },
  instructionBox: {
    borderRadius: 12,
    padding: 14,
    width: '100%',
    alignItems: 'center',
    marginTop: 16,
  },
  instructionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  scanFrame: {
    width: 220,
    height: 220,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderWidth: 4,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  bottomButtons: {
    width: '100%',
    marginBottom: 24,
  },
  manualButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  manualButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ScanScreen;
