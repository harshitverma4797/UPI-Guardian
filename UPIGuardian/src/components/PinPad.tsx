import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '../theme';

interface PinPadProps {
  onComplete: (pin: string) => void;
}

export function PinPad({ onComplete }: PinPadProps) {
  const [pin, setPin] = useState('');

  const handlePress = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      if (newPin.length === 4) {
        setTimeout(() => onComplete(newPin), 300);
      }
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  const digits = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['', '0', '⌫'],
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enter UPI PIN</Text>
      <Text style={styles.subtitle}>Confirm your identity to proceed</Text>

      {/* PIN Dots */}
      <View style={styles.dotsRow}>
        {[0, 1, 2, 3].map(i => (
          <View
            key={i}
            style={[
              styles.dot,
              i < pin.length && styles.dotFilled,
            ]}
          />
        ))}
      </View>

      {/* Keypad */}
      <View style={styles.keypad}>
        {digits.map((row, rowIdx) => (
          <View key={rowIdx} style={styles.keypadRow}>
            {row.map((digit, colIdx) => {
              if (digit === '') {
                return <View key={colIdx} style={styles.keyEmpty} />;
              }
              return (
                <Pressable
                  key={colIdx}
                  style={({ pressed }) => [
                    styles.key,
                    pressed && styles.keyPressed,
                  ]}
                  onPress={() =>
                    digit === '⌫' ? handleDelete() : handlePress(digit)
                  }
                >
                  <Text style={styles.keyText}>{digit}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  title: {
    ...Typography.title,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxl,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: Spacing.base,
    marginBottom: Spacing.xxl,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.textSecondary,
    backgroundColor: 'transparent',
  },
  dotFilled: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  keypad: {
    gap: Spacing.md,
  },
  keypadRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  key: {
    width: 72,
    height: 56,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  keyPressed: {
    backgroundColor: Colors.surfaceLight,
  },
  keyEmpty: {
    width: 72,
    height: 56,
  },
  keyText: {
    ...Typography.title,
    color: Colors.textPrimary,
  },
});
