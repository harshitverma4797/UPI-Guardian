import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, BorderRadius } from '../src/theme';
import { GlassCard } from '../src/components';
import { fetchPaymentHistory, PaymentHistoryItem } from '../src/api';

const { width } = Dimensions.get('window');

const MOCK_TRANSACTIONS: PaymentHistoryItem[] = [
  { id: '1', name: 'Amazon India', vpa: 'merchant@upi', amount: -499, time: 'Today, 2:30 PM', safe: true, note: '' },
  { id: '2', name: 'Rahul Sharma', vpa: 'friend@upi', amount: -200, time: 'Today, 11:15 AM', safe: true, note: '' },
  { id: '3', name: 'BSES Yamuna', vpa: 'electricity@upi', amount: -1250, time: 'Yesterday', safe: true, note: '' },
  { id: '4', name: 'Unknown User', vpa: 'unknown@upi', amount: -15000, time: 'Yesterday', safe: false, note: '' },
];

const STATS = [
  { label: 'Protected', value: '₹2.4L', subtitle: 'Total secured' },
  { label: 'Scans', value: '847', subtitle: 'Transactions analyzed' },
  { label: 'Blocked', value: '23', subtitle: 'Threats stopped' },
];

function FadeInView({ delay = 0, children, style }: any) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 500, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 500, delay, easing: Easing.out(Easing.ease), useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const pulseScale = useRef(new Animated.Value(1)).current;
  const shieldGlow = useRef(new Animated.Value(0.3)).current;
  const [transactions, setTransactions] = useState<PaymentHistoryItem[]>(MOCK_TRANSACTIONS);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseScale, { toValue: 1.05, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseScale, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(shieldGlow, { toValue: 0.7, duration: 1500, useNativeDriver: true }),
        Animated.timing(shieldGlow, { toValue: 0.3, duration: 1500, useNativeDriver: true }),
      ])
    ).start();

    // Fetch live transactions
    const loadHistory = async () => {
      const data = await fetchPaymentHistory('user123');
      if (data && data.length > 0) {
        setTransactions(data);
      }
    };
    loadHistory();
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <FadeInView delay={100} style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back</Text>
            <Text style={styles.appName}>UPI Guardian</Text>
          </View>
          <View style={styles.statusBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Active</Text>
          </View>
        </FadeInView>

        {/* Hero Shield */}
        <FadeInView delay={200} style={styles.heroSection}>
          <View style={styles.shieldContainer}>
            <Animated.View style={[styles.shieldGlow, { opacity: shieldGlow }]} />
            <Animated.View style={[styles.shield, { transform: [{ scale: pulseScale }] }]}>
              <View style={styles.shieldInner}>
                <Text style={styles.shieldCheck}>✓</Text>
              </View>
            </Animated.View>
          </View>
          <Text style={styles.heroTitle}>All Systems Secure</Text>
          <Text style={styles.heroSubtitle}>Your transactions are being actively monitored</Text>
        </FadeInView>

        {/* Stats Row */}
        <FadeInView delay={300} style={styles.statsRow}>
          {STATS.map((stat, i) => (
            <GlassCard key={i} style={styles.statCard}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statSubtitle}>{stat.subtitle}</Text>
            </GlassCard>
          ))}
        </FadeInView>

        {/* Quick Actions */}
        <FadeInView delay={400}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.actionPrimary}
              activeOpacity={0.8}
              onPress={() => router.push('/pay')}
            >
              <LinearGradient
                colors={[Colors.primary, '#B8DC14']}
                style={styles.actionGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.actionPrimaryIcon}>💸</Text>
                <Text style={styles.actionPrimaryText}>Pay Now</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionSecondary}
              activeOpacity={0.8}
              onPress={() => router.push({
                pathname: '/pay',
                params: { preset: 'scam' },
              })}
            >
              <Text style={styles.actionSecIcon}>🔍</Text>
              <Text style={styles.actionSecText}>Demo Scam</Text>
              <Text style={styles.actionSecSub}>Test detection</Text>
            </TouchableOpacity>
          </View>
        </FadeInView>

        {/* Recent Transactions */}
        <FadeInView delay={500}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {transactions.map((tx) => (
            <GlassCard key={tx.id} style={styles.txCard}>
              <View style={styles.txRow}>
                <View style={[styles.txAvatar, !tx.safe && styles.txAvatarDanger]}>
                  <Text style={[styles.txAvatarText, !tx.safe && { color: Colors.riskHigh }]}>
                    {tx.name.charAt(0)}
                  </Text>
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txName}>{tx.name}</Text>
                  <Text style={styles.txTime}>{tx.time}</Text>
                </View>
                <View style={styles.txAmountCol}>
                  <Text style={[styles.txAmount, !tx.safe && styles.txAmountBlocked]}>
                    {tx.safe ? `₹${Math.abs(tx.amount)}` : 'BLOCKED'}
                  </Text>
                  {!tx.safe && (
                    <View style={styles.blockedBadge}>
                      <Text style={styles.blockedText}>🛡️ Protected</Text>
                    </View>
                  )}
                </View>
              </View>
            </GlassCard>
          ))}
        </FadeInView>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.lg, paddingTop: 60 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  greeting: { ...Typography.caption, color: Colors.textSecondary },
  appName: { ...Typography.headline, color: Colors.textPrimary },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primaryDim,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.primaryMuted,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary, marginRight: Spacing.xs },
  statusText: { ...Typography.pill, color: Colors.primary },
  heroSection: { alignItems: 'center', marginBottom: Spacing.xxl },
  shieldContainer: { width: 120, height: 120, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.base },
  shieldGlow: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: Colors.primary },
  shield: {
    width: 72, height: 82, borderRadius: 12, borderBottomLeftRadius: 36, borderBottomRightRadius: 36,
    borderWidth: 2.5, borderColor: Colors.primary, backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  shieldInner: { alignItems: 'center', justifyContent: 'center' },
  shieldCheck: { fontSize: 28, color: Colors.primary, fontWeight: '700' },
  heroTitle: { ...Typography.title, color: Colors.textPrimary, marginBottom: Spacing.xs },
  heroSubtitle: { ...Typography.caption, color: Colors.textSecondary, textAlign: 'center' },
  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xxl },
  statCard: { flex: 1, alignItems: 'center', padding: Spacing.md },
  statValue: { ...Typography.title, color: Colors.primary, marginBottom: 2 },
  statLabel: { ...Typography.captionMedium, color: Colors.textPrimary, marginBottom: 2 },
  statSubtitle: { ...Typography.pill, color: Colors.textSecondary, textAlign: 'center' },
  sectionTitle: { ...Typography.subtitle, color: Colors.textPrimary, marginBottom: Spacing.base },
  actionsRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xxl },
  actionPrimary: { flex: 1.2, borderRadius: BorderRadius.lg, overflow: 'hidden' },
  actionGradient: { paddingVertical: Spacing.xl, paddingHorizontal: Spacing.lg, borderRadius: BorderRadius.lg },
  actionPrimaryIcon: { fontSize: 28, marginBottom: Spacing.sm },
  actionPrimaryText: { ...Typography.button, color: Colors.textDark },
  actionSecondary: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, borderWidth: 1, borderColor: Colors.glassBorder, justifyContent: 'center',
  },
  actionSecIcon: { fontSize: 24, marginBottom: Spacing.sm },
  actionSecText: { ...Typography.bodyMedium, color: Colors.textPrimary, marginBottom: 2 },
  actionSecSub: { ...Typography.pill, color: Colors.textSecondary },
  txCard: { marginBottom: Spacing.sm, padding: Spacing.base },
  txRow: { flexDirection: 'row', alignItems: 'center' },
  txAvatar: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primaryDim,
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
  },
  txAvatarDanger: { backgroundColor: Colors.riskHighDim },
  txAvatarText: { ...Typography.subtitle, color: Colors.primary },
  txInfo: { flex: 1 },
  txName: { ...Typography.bodyMedium, color: Colors.textPrimary },
  txTime: { ...Typography.caption, color: Colors.textSecondary },
  txAmountCol: { alignItems: 'flex-end' },
  txAmount: { ...Typography.bodyMedium, color: Colors.textPrimary },
  txAmountBlocked: { ...Typography.pill, color: Colors.riskHigh },
  blockedBadge: { marginTop: 2 },
  blockedText: { ...Typography.pill, color: Colors.primary },
});
