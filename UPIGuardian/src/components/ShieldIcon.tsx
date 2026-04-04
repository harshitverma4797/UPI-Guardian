import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { Colors } from '../theme';
import { RiskLevel } from '../engine/riskEngine';

interface ShieldIconProps {
  riskLevel: RiskLevel;
  size?: number;
  animated?: boolean;
}

const SHIELD_COLORS: Record<RiskLevel, string> = {
  LOW: Colors.riskLow,
  MEDIUM: Colors.riskMedium,
  HIGH: Colors.riskHigh,
};

export function ShieldIcon({ riskLevel, size = 80, animated = true }: ShieldIconProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const glowOpacity = useRef(new Animated.Value(0.3)).current;
  const color = SHIELD_COLORS[riskLevel];

  useEffect(() => {
    if (animated) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.08, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowOpacity, { toValue: 0.6, duration: 800, useNativeDriver: true }),
          Animated.timing(glowOpacity, { toValue: 0.2, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [animated]);

  return (
    <View style={[styles.container, { width: size * 1.5, height: size * 1.5 }]}>
      <Animated.View
        style={[
          styles.glow,
          {
            width: size * 1.4,
            height: size * 1.4,
            borderRadius: size * 0.7,
            backgroundColor: color,
            opacity: glowOpacity,
          },
        ]}
      />
      <Animated.View style={[styles.shield, { transform: [{ scale }] }]}>
        <View
          style={[
            styles.shieldBody,
            {
              width: size,
              height: size * 1.1,
              borderRadius: size * 0.15,
              borderBottomLeftRadius: size * 0.5,
              borderBottomRightRadius: size * 0.5,
              borderColor: color,
            },
          ]}
        >
          {riskLevel === 'LOW' && (
            <View style={styles.checkContainer}>
              <View style={[styles.checkLong, { backgroundColor: color }]} />
              <View style={[styles.checkShort, { backgroundColor: color }]} />
            </View>
          )}
          {riskLevel === 'MEDIUM' && (
            <View style={styles.exclamationContainer}>
              <View style={[styles.exclamationLine, { backgroundColor: color }]} />
              <View style={[styles.exclamationDot, { backgroundColor: color }]} />
            </View>
          )}
          {riskLevel === 'HIGH' && (
            <View style={styles.crossContainer}>
              <View style={[styles.crossLine1, { backgroundColor: color }]} />
              <View style={[styles.crossLine2, { backgroundColor: color }]} />
            </View>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute' },
  shield: { alignItems: 'center', justifyContent: 'center' },
  shieldBody: {
    borderWidth: 2.5,
    backgroundColor: 'rgba(26, 26, 26, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkContainer: { width: 30, height: 24, position: 'relative' },
  checkLong: {
    position: 'absolute', width: 22, height: 3, borderRadius: 2,
    transform: [{ rotate: '45deg' }], bottom: 6, right: 0,
  },
  checkShort: {
    position: 'absolute', width: 12, height: 3, borderRadius: 2,
    transform: [{ rotate: '-45deg' }], bottom: 6, left: 0,
  },
  exclamationContainer: { alignItems: 'center' },
  exclamationLine: { width: 4, height: 28, borderRadius: 2, marginBottom: 6 },
  exclamationDot: { width: 5, height: 5, borderRadius: 3 },
  crossContainer: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  crossLine1: {
    position: 'absolute', width: 28, height: 3, borderRadius: 2,
    transform: [{ rotate: '45deg' }],
  },
  crossLine2: {
    position: 'absolute', width: 28, height: 3, borderRadius: 2,
    transform: [{ rotate: '-45deg' }],
  },
});
