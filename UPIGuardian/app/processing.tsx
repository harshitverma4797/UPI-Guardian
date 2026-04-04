import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors, Typography, Spacing } from '../src/theme';
import { ScannerAnimation } from '../src/components';
import { analyzeTransaction } from '../src/api';
import { RiskResult } from '../src/engine/riskEngine';

export default function ProcessingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    receiver_vpa: string;
    amount_inr: string;
    transaction_note: string;
  }>();

  const textOpacity = useRef(new Animated.Value(0.4)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;
  const [statusText, setStatusText] = useState('Initializing security scan...');
  const [progress, setProgress] = useState(0);
  const [source, setSource] = useState<'backend' | 'local' | null>(null);

  useEffect(() => {
    Animated.timing(fadeIn, { toValue: 1, duration: 300, useNativeDriver: true }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(textOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(textOpacity, { toValue: 0.4, duration: 500, useNativeDriver: true }),
      ])
    ).start();

    // Step through scan stages while the API call runs in parallel
    const t1 = setTimeout(() => { setStatusText('Checking behavioral fingerprint...'); setProgress(25); }, 300);
    const t2 = setTimeout(() => { setStatusText('Scanning transaction metadata...'); setProgress(50); }, 600);
    const t3 = setTimeout(() => { setStatusText('Contacting security engine...'); setProgress(65); }, 900);

    // Fire the actual API call (with automatic local fallback)
    const payload = {
      user_id: 'usr_demo_123',
      receiver_vpa: params.receiver_vpa || 'unknown@upi',
      amount_inr: parseFloat(params.amount_inr || '0'),
      transaction_note: params.transaction_note || '',
      timestamp: new Date().toISOString(),
    };

    // We want to show the animation for at least 1.2s, then navigate
    const startTime = Date.now();
    const MIN_DISPLAY_MS = 1200;

    analyzeTransaction(payload).then(({ result, source: apiSource }) => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);

      setTimeout(() => {
        setStatusText('Analysis complete.');
        setProgress(100);
        setSource(apiSource);

        setTimeout(() => {
          router.replace({
            pathname: '/result',
            params: {
              risk_score: String(result.risk_score),
              risk_level: result.risk_level,
              triggers: JSON.stringify(result.triggers),
              recommended_action: result.recommended_action,
              receiver_vpa: params.receiver_vpa || '',
              amount_inr: params.amount_inr || '0',
            },
          });
        }, 300);
      }, remaining);
    });

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeIn }]}>
        <View style={styles.scannerWrapper}>
          <ScannerAnimation />
        </View>
        <Animated.Text style={[styles.statusText, { opacity: textOpacity }]}>
          {statusText}
        </Animated.Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <View style={styles.detailsRow}>
          <Text style={styles.detailLabel}>Receiver</Text>
          <Text style={styles.detailValue}>{params.receiver_vpa}</Text>
        </View>
        <View style={styles.detailsRow}>
          <Text style={styles.detailLabel}>Amount</Text>
          <Text style={styles.detailValue}>₹{parseFloat(params.amount_inr || '0').toLocaleString()}</Text>
        </View>
        {source && (
          <View style={styles.sourceRow}>
            <View style={[styles.sourceDot, source === 'backend' ? styles.sourceDotOnline : styles.sourceDotLocal]} />
            <Text style={styles.sourceText}>
              {source === 'backend' ? 'Backend connected' : 'Running locally'}
            </Text>
          </View>
        )}
        <Text style={styles.footerText}>
          UPI Guardian is analyzing this transaction for potential risks
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'center', alignItems: 'center' },
  content: { alignItems: 'center', paddingHorizontal: Spacing.xxl, width: '100%' },
  scannerWrapper: { marginBottom: Spacing.xxl },
  statusText: { ...Typography.subtitle, color: Colors.primary, marginBottom: Spacing.xl, textAlign: 'center' },
  progressTrack: { width: '80%', height: 3, backgroundColor: Colors.surface, borderRadius: 2, marginBottom: Spacing.xxl, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  detailsRow: { flexDirection: 'row', justifyContent: 'space-between', width: '80%', marginBottom: Spacing.sm },
  detailLabel: { ...Typography.caption, color: Colors.textSecondary },
  detailValue: { ...Typography.captionMedium, color: Colors.textPrimary },
  sourceRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.md, marginBottom: Spacing.sm },
  sourceDot: { width: 8, height: 8, borderRadius: 4, marginRight: Spacing.xs },
  sourceDotOnline: { backgroundColor: '#4ADE80' },
  sourceDotLocal: { backgroundColor: Colors.riskMedium },
  sourceText: { ...Typography.caption, color: Colors.textSecondary },
  footerText: { ...Typography.caption, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.xxl, paddingHorizontal: Spacing.xl },
});
