import React, { useState, useEffect, useRef } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors, Typography, Spacing, BorderRadius } from '../src/theme';
import { GlassCard, RiskBadge, ShieldIcon, PinPad } from '../src/components';
import { RiskLevel, getReceiverName } from '../src/engine/riskEngine';

function FadeInView({ delay = 0, children, style }: any) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 500, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 500, delay, easing: Easing.out(Easing.ease), useNativeDriver: true }),
    ]).start();
  }, []);
  return <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    risk_score: string;
    risk_level: string;
    triggers: string;
    recommended_action: string;
    receiver_vpa: string;
    amount_inr: string;
  }>();

  const riskScore = parseInt(params.risk_score || '0');
  const riskLevel = (params.risk_level || 'LOW') as RiskLevel;
  const triggers: string[] = JSON.parse(params.triggers || '[]');
  const receiverVpa = params.receiver_vpa || '';
  const amountInr = parseFloat(params.amount_inr || '0');
  const receiverName = getReceiverName(receiverVpa);

  const [acknowledged, setAcknowledged] = useState(false);
  const [showPin, setShowPin] = useState(riskLevel === 'LOW');
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    try {
      if (riskLevel === 'HIGH') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } else if (riskLevel === 'MEDIUM') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (e) {}
  }, []);

  const handlePinComplete = () => {
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch (e) {}
    setShowSuccess(true);
  };

  const handleProceed = () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch (e) {}
    setShowPin(true);
  };

  if (showSuccess) {
    return <SuccessView amount={amountInr} receiverName={receiverName} router={router} />;
  }

  if (showPin) {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.centerContent}>
          <FadeInView delay={0} style={styles.pinSection}>
            <FadeInView delay={200} style={styles.verifiedRow}>
              <ShieldIcon riskLevel="LOW" size={50} animated={false} />
              <View style={styles.verifiedInfo}>
                <Text style={styles.verifiedText}>Verified Safe</Text>
                <Text style={styles.verifiedSub}>Risk Score: {riskScore}/100</Text>
              </View>
            </FadeInView>

            <GlassCard style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>To</Text>
                <Text style={styles.summaryValue}>{receiverName}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>VPA</Text>
                <Text style={styles.summaryValue}>{receiverVpa}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Amount</Text>
                <Text style={styles.summaryAmount}>₹{amountInr.toLocaleString()}</Text>
              </View>
            </GlassCard>

            <PinPad onComplete={handlePinComplete} />
          </FadeInView>
        </ScrollView>
      </View>
    );
  }

  // MEDIUM RISK
  if (riskLevel === 'MEDIUM') {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <FadeInView delay={0}>
            <View style={styles.mediumHeader}>
              <ShieldIcon riskLevel="MEDIUM" size={70} />
              <Text style={styles.mediumTitle}>⚠️ Caution Advised</Text>
              <Text style={styles.mediumSubtitle}>We detected some risk indicators in this transaction</Text>
            </View>

            <GlassCard style={styles.scoreCard} borderColor="rgba(255, 176, 32, 0.3)">
              <View style={styles.scoreRow}>
                <Text style={styles.scoreLabel}>Risk Score</Text>
                <Text style={[styles.scoreValue, { color: Colors.riskMedium }]}>{riskScore}/100</Text>
              </View>
              <View style={styles.scoreBar}>
                <View style={[styles.scoreBarFill, { width: `${riskScore}%`, backgroundColor: Colors.riskMedium }]} />
              </View>
            </GlassCard>

            <Text style={styles.triggersTitle}>Risk Indicators</Text>
            <View style={styles.triggersGrid}>
              {triggers.map((trigger, i) => (
                <RiskBadge key={i} label={trigger} riskLevel="MEDIUM" />
              ))}
            </View>

            <GlassCard style={styles.txSummaryCard} borderColor="rgba(255, 176, 32, 0.15)">
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>To</Text>
                <Text style={styles.summaryValue}>{receiverName}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>VPA</Text>
                <Text style={styles.summaryValue}>{receiverVpa}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Amount</Text>
                <Text style={[styles.summaryAmount, { color: Colors.riskMedium }]}>₹{amountInr.toLocaleString()}</Text>
              </View>
            </GlassCard>

            <TouchableOpacity style={styles.checkboxRow} activeOpacity={0.7} onPress={() => setAcknowledged(!acknowledged)}>
              <View style={[styles.checkbox, acknowledged && styles.checkboxChecked]}>
                {acknowledged && <Text style={styles.checkMark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>I have verified this receiver and understand the associated risks</Text>
            </TouchableOpacity>

            <View style={styles.actionsCol}>
              <TouchableOpacity activeOpacity={0.85} disabled={!acknowledged} onPress={handleProceed}
                style={[styles.proceedBtn, !acknowledged && styles.proceedBtnDisabled]}>
                <Text style={styles.proceedText}>Proceed with Caution</Text>
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.85} onPress={() => router.replace('/')} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel Transaction</Text>
              </TouchableOpacity>
            </View>
            <View style={{ height: 40 }} />
          </FadeInView>
        </ScrollView>
      </View>
    );
  }

  // HIGH RISK — BLOCK
  return (
    <View style={styles.highContainer}>
      <View style={styles.highOverlay}>
        <ScrollView contentContainerStyle={styles.highContent}>
          <FadeInView delay={0}>
            <View style={styles.highShieldSection}>
              <ShieldIcon riskLevel="HIGH" size={90} />
            </View>

            <FadeInView delay={200}>
              <Text style={styles.highTitle}>🚨 Transaction Blocked</Text>
              <Text style={styles.highSubtitle}>For Your Safety</Text>
            </FadeInView>

            <FadeInView delay={400}>
              <GlassCard style={styles.highScoreCard} borderColor="rgba(255, 72, 66, 0.4)">
                <View style={styles.scoreRow}>
                  <Text style={styles.scoreLabel}>Threat Level</Text>
                  <Text style={[styles.scoreValue, { color: Colors.riskHigh }]}>{riskScore}/100</Text>
                </View>
                <View style={styles.scoreBar}>
                  <View style={[styles.scoreBarFill, { width: `${riskScore}%`, backgroundColor: Colors.riskHigh }]} />
                </View>
              </GlassCard>
            </FadeInView>

            <FadeInView delay={500}>
              <GlassCard style={styles.explanationCard} borderColor="rgba(255, 72, 66, 0.2)">
                <Text style={styles.explanationTitle}>Scam Pattern Detected</Text>
                <Text style={styles.explanationBody}>
                  This transaction matches patterns of known scams. The following risk indicators were flagged by our security engine:
                </Text>
                {triggers.map((trigger, i) => (
                  <View key={i} style={styles.triggerItem}>
                    <Text style={styles.triggerBullet}>•</Text>
                    <Text style={styles.triggerText}>{trigger}</Text>
                  </View>
                ))}
              </GlassCard>
            </FadeInView>

            <FadeInView delay={600}>
              <GlassCard style={styles.blockedDetails} borderColor="rgba(255, 72, 66, 0.15)">
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Receiver</Text>
                  <Text style={[styles.summaryValue, { color: Colors.riskHigh }]}>{receiverName}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>VPA</Text>
                  <Text style={styles.summaryValue}>{receiverVpa}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Amount (Blocked)</Text>
                  <Text style={[styles.summaryAmount, { color: Colors.riskHigh, textDecorationLine: 'line-through' }]}>
                    ₹{amountInr.toLocaleString()}
                  </Text>
                </View>
              </GlassCard>
            </FadeInView>

            <FadeInView delay={700} style={styles.highCta}>
              <TouchableOpacity activeOpacity={0.85}
                onPress={() => { try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch(e) {} router.replace('/'); }}
                style={styles.safeBtn}>
                <LinearGradient colors={[Colors.primary, '#B8DC14']} style={styles.safeBtnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                  <Text style={styles.safeBtnText}>🛡️ Return to Safety</Text>
                </LinearGradient>
              </TouchableOpacity>
              <Text style={styles.highFooter}>If you believe this is an error, contact your bank directly</Text>
            </FadeInView>
            <View style={{ height: 40 }} />
          </FadeInView>
        </ScrollView>
      </View>
    </View>
  );
}

function SuccessView({ amount, receiverName, router }: { amount: number; receiverName: string; router: any }) {
  const checkScale = useRef(new Animated.Value(0)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeIn, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    Animated.sequence([
      Animated.delay(200),
      Animated.spring(checkScale, { toValue: 1, friction: 4, tension: 60, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={styles.successContainer}>
      <Animated.View style={[styles.successContent, { opacity: fadeIn }]}>
        <Animated.View style={[styles.successCircle, { transform: [{ scale: checkScale }] }]}>
          <Text style={styles.successCheck}>✓</Text>
        </Animated.View>
        <FadeInView delay={300}><Text style={styles.successTitle}>Payment Successful!</Text></FadeInView>
        <FadeInView delay={400}><Text style={styles.successAmount}>₹{amount.toLocaleString()}</Text></FadeInView>
        <FadeInView delay={500}><Text style={styles.successTo}>Sent to {receiverName}</Text></FadeInView>
        <FadeInView delay={600}>
          <View style={styles.successBadge}>
            <Text style={styles.successBadgeText}>🛡️ Secured by UPI Guardian</Text>
          </View>
        </FadeInView>
        <FadeInView delay={700} style={styles.successCta}>
          <TouchableOpacity activeOpacity={0.85} onPress={() => router.replace('/')} style={styles.doneBtn}>
            <LinearGradient colors={[Colors.primary, '#B8DC14']} style={styles.doneBtnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              <Text style={styles.doneBtnText}>Done</Text>
            </LinearGradient>
          </TouchableOpacity>
        </FadeInView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  centerContent: { flexGrow: 1, paddingHorizontal: Spacing.lg, paddingTop: 60, paddingBottom: 40 },
  scrollContent: { paddingHorizontal: Spacing.lg, paddingTop: 60, paddingBottom: 40 },
  pinSection: { alignItems: 'center' },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xl },
  verifiedInfo: { marginLeft: Spacing.md },
  verifiedText: { ...Typography.title, color: Colors.primary },
  verifiedSub: { ...Typography.caption, color: Colors.textSecondary },
  summaryCard: { width: '100%', marginBottom: Spacing.xl },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  summaryLabel: { ...Typography.caption, color: Colors.textSecondary },
  summaryValue: { ...Typography.bodyMedium, color: Colors.textPrimary },
  summaryAmount: { ...Typography.title, color: Colors.primary },
  divider: { height: 1, backgroundColor: Colors.glassBorder, marginVertical: Spacing.sm },
  mediumHeader: { alignItems: 'center', marginBottom: Spacing.xxl },
  mediumTitle: { ...Typography.headline, color: Colors.riskMedium, marginTop: Spacing.base, textAlign: 'center' },
  mediumSubtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm },
  scoreCard: { marginBottom: Spacing.xl },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  scoreLabel: { ...Typography.bodyMedium, color: Colors.textPrimary },
  scoreValue: { ...Typography.title, fontVariant: ['tabular-nums'] },
  scoreBar: { height: 6, backgroundColor: Colors.surface, borderRadius: 3, overflow: 'hidden' },
  scoreBarFill: { height: '100%', borderRadius: 3 },
  triggersTitle: { ...Typography.subtitle, color: Colors.textPrimary, marginBottom: Spacing.md },
  triggersGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: Spacing.xl },
  txSummaryCard: { marginBottom: Spacing.xl },
  checkboxRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: Spacing.xl, paddingHorizontal: Spacing.xs },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: Colors.riskMedium, marginRight: Spacing.md, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  checkboxChecked: { backgroundColor: Colors.riskMedium },
  checkMark: { color: Colors.textDark, fontSize: 14, fontWeight: '700' },
  checkboxLabel: { ...Typography.body, color: Colors.textPrimary, flex: 1 },
  actionsCol: { gap: Spacing.md },
  proceedBtn: { backgroundColor: Colors.riskMedium, borderRadius: BorderRadius.lg, paddingVertical: Spacing.base + 2, alignItems: 'center' },
  proceedBtnDisabled: { opacity: 0.35 },
  proceedText: { ...Typography.button, color: Colors.textDark },
  cancelBtn: { borderRadius: BorderRadius.lg, paddingVertical: Spacing.base, alignItems: 'center', borderWidth: 1, borderColor: Colors.glassBorder },
  cancelText: { ...Typography.button, color: Colors.textSecondary },
  highContainer: { flex: 1, backgroundColor: Colors.riskHighDim },
  highOverlay: { flex: 1, backgroundColor: 'rgba(4, 4, 1, 0.92)' },
  highContent: { paddingHorizontal: Spacing.lg, paddingTop: 80, paddingBottom: 40, alignItems: 'center' },
  highShieldSection: { marginBottom: Spacing.lg, alignItems: 'center' },
  highTitle: { ...Typography.headline, color: Colors.riskHigh, textAlign: 'center', fontSize: 26 },
  highSubtitle: { ...Typography.title, color: Colors.textPrimary, textAlign: 'center', marginBottom: Spacing.xxl },
  highScoreCard: { width: '100%', marginBottom: Spacing.xl },
  explanationCard: { width: '100%', marginBottom: Spacing.xl },
  explanationTitle: { ...Typography.subtitle, color: Colors.riskHigh, marginBottom: Spacing.md },
  explanationBody: { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.base, lineHeight: 22 },
  triggerItem: { flexDirection: 'row', marginBottom: Spacing.sm, paddingLeft: Spacing.xs },
  triggerBullet: { ...Typography.body, color: Colors.riskHigh, marginRight: Spacing.sm },
  triggerText: { ...Typography.body, color: Colors.textPrimary, flex: 1 },
  blockedDetails: { width: '100%', marginBottom: Spacing.xl },
  highCta: { width: '100%', alignItems: 'center' },
  safeBtn: { width: '100%', borderRadius: BorderRadius.lg, overflow: 'hidden', marginBottom: Spacing.base },
  safeBtnGradient: { paddingVertical: Spacing.base + 2, alignItems: 'center', borderRadius: BorderRadius.lg },
  safeBtnText: { ...Typography.button, color: Colors.textDark },
  highFooter: { ...Typography.caption, color: Colors.textSecondary, textAlign: 'center' },
  successContainer: { flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' },
  successContent: { alignItems: 'center', paddingHorizontal: Spacing.xxl },
  successCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.primaryDim, borderWidth: 3, borderColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xl },
  successCheck: { fontSize: 44, color: Colors.primary, fontWeight: '700' },
  successTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.sm },
  successAmount: { ...Typography.heroAmount, color: Colors.primary, marginBottom: Spacing.sm },
  successTo: { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.xxl },
  successBadge: { backgroundColor: Colors.primaryDim, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.primaryMuted, marginBottom: Spacing.xxxl },
  successBadgeText: { ...Typography.captionMedium, color: Colors.primary },
  successCta: { width: '100%' },
  doneBtn: { borderRadius: BorderRadius.lg, overflow: 'hidden' },
  doneBtnGradient: { paddingVertical: Spacing.base + 2, alignItems: 'center', borderRadius: BorderRadius.lg },
  doneBtnText: { ...Typography.button, color: Colors.textDark },
});
