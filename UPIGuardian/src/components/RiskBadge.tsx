import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '../theme';
import { RiskLevel } from '../engine/riskEngine';

interface RiskBadgeProps {
  label: string;
  riskLevel: RiskLevel;
}

const BADGE_COLORS: Record<RiskLevel, { bg: string; text: string; border: string }> = {
  LOW: { bg: Colors.primaryDim, text: Colors.primary, border: Colors.primaryMuted },
  MEDIUM: { bg: Colors.riskMediumDim, text: Colors.riskMedium, border: 'rgba(255, 176, 32, 0.3)' },
  HIGH: { bg: Colors.riskHighDim, text: Colors.riskHigh, border: 'rgba(255, 72, 66, 0.3)' },
};

export function RiskBadge({ label, riskLevel }: RiskBadgeProps) {
  const colors = BADGE_COLORS[riskLevel];

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg, borderColor: colors.border }]}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  label: {
    ...Typography.pill,
  },
});
