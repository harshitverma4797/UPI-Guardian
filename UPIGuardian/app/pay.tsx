import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, BorderRadius } from '../src/theme';
import { GlassCard } from '../src/components';
import { DEMO_PRESETS, getReceiverName } from '../src/engine/riskEngine';

function FadeInView({ delay = 0, children, style }: any) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 400, delay, easing: Easing.out(Easing.ease), useNativeDriver: true }),
    ]).start();
  }, []);
  return <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

export default function PayScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ preset?: string }>();

  const [receiverVpa, setReceiverVpa] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [receiverName, setReceiverName] = useState('');

  useEffect(() => {
    if (params.preset && params.preset in DEMO_PRESETS) {
      const preset = DEMO_PRESETS[params.preset as keyof typeof DEMO_PRESETS];
      setReceiverVpa(preset.receiver_vpa);
      setAmount(preset.amount);
      setNote(preset.note);
      setReceiverName(preset.receiver_name);
    }
  }, [params.preset]);

  useEffect(() => {
    if (receiverVpa.length > 3) {
      setReceiverName(getReceiverName(receiverVpa));
    } else {
      setReceiverName('');
    }
  }, [receiverVpa]);

  const isValid = receiverVpa.includes('@') && amount.length > 0 && parseFloat(amount) > 0 && note.trim().length > 0;

  const handlePay = () => {
    router.push({
      pathname: '/processing',
      params: {
        receiver_vpa: receiverVpa,
        amount_inr: amount,
        transaction_note: note,
      },
    });
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <FadeInView delay={100} style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Send Money</Text>
          </FadeInView>

          <FadeInView delay={200}>
            <GlassCard style={styles.receiverCard}>
              <View style={styles.avatarRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {receiverName ? receiverName.charAt(0).toUpperCase() : '?'}
                  </Text>
                </View>
                <View style={styles.avatarInfo}>
                  {receiverName ? (
                    <Text style={styles.receiverName}>{receiverName}</Text>
                  ) : (
                    <Text style={styles.receiverPlaceholder}>Enter recipient details</Text>
                  )}
                </View>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>UPI ID / VPA</Text>
                <TextInput
                  style={styles.input}
                  value={receiverVpa}
                  onChangeText={setReceiverVpa}
                  placeholder="name@upi"
                  placeholderTextColor={Colors.textSecondary}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                />
              </View>
            </GlassCard>
          </FadeInView>

          <FadeInView delay={300}>
            <GlassCard style={styles.amountCard}>
              <Text style={styles.amountLabel}>Amount</Text>
              <View style={styles.amountRow}>
                <Text style={styles.currencySign}>₹</Text>
                <TextInput
                  style={styles.amountInput}
                  value={amount}
                  onChangeText={setAmount}
                  placeholder="0"
                  placeholderTextColor={'rgba(248, 251, 224, 0.2)'}
                  keyboardType="numeric"
                  maxLength={8}
                />
              </View>
            </GlassCard>
          </FadeInView>

          <FadeInView delay={400}>
            <GlassCard style={receiverVpa.includes('@') && amount.length > 0 && note.trim().length === 0 ? styles.noteCardRequired : undefined}
              borderColor={receiverVpa.includes('@') && amount.length > 0 && note.trim().length === 0 ? 'rgba(255, 72, 66, 0.4)' : undefined}>
              <Text style={styles.inputLabel}>
                Transaction Note <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={note}
                onChangeText={setNote}
                placeholder="What's this for? (required)"
                placeholderTextColor={Colors.textSecondary}
                autoCapitalize="sentences"
              />
              {receiverVpa.includes('@') && amount.length > 0 && note.trim().length === 0 && (
                <Text style={styles.requiredHint}>Please enter a transaction note to proceed</Text>
              )}
            </GlassCard>
          </FadeInView>

          <FadeInView delay={500}>
            <Text style={styles.presetsTitle}>Quick Demo Presets</Text>
            <View style={styles.presetsRow}>
              {Object.entries(DEMO_PRESETS).map(([key, preset]) => (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.presetBtn,
                    key === 'safe' && styles.presetSafe,
                    key === 'medium' && styles.presetMedium,
                    key === 'scam' && styles.presetScam,
                  ]}
                  onPress={() => {
                    setReceiverVpa(preset.receiver_vpa);
                    setAmount(preset.amount);
                    setNote(preset.note);
                    setReceiverName(preset.receiver_name);
                  }}
                >
                  <Text style={styles.presetEmoji}>
                    {key === 'safe' ? '✅' : key === 'medium' ? '⚠️' : '🚨'}
                  </Text>
                  <Text style={[
                    styles.presetLabel,
                    key === 'safe' && { color: Colors.riskLow },
                    key === 'medium' && { color: Colors.riskMedium },
                    key === 'scam' && { color: Colors.riskHigh },
                  ]}>
                    {key === 'safe' ? 'Safe' : key === 'medium' ? 'Medium' : 'Scam'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </FadeInView>

          <View style={{ height: 120 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      <FadeInView delay={600} style={styles.ctaContainer}>
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={!isValid}
          onPress={handlePay}
          style={[styles.ctaBtn, !isValid && styles.ctaBtnDisabled]}
        >
          <LinearGradient
            colors={isValid ? [Colors.primary, '#B8DC14'] : ['#333', '#222']}
            style={styles.ctaGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={[styles.ctaText, !isValid && styles.ctaTextDisabled]}>
              🛡️ Pay Securely
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </FadeInView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.lg, paddingTop: 60 },
  header: { marginBottom: Spacing.xl },
  backBtn: { marginBottom: Spacing.md },
  backText: { ...Typography.body, color: Colors.textSecondary },
  title: { ...Typography.headline, color: Colors.textPrimary },
  receiverCard: { marginBottom: Spacing.base },
  avatarRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.base },
  avatar: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.primaryDim,
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
    borderWidth: 1.5, borderColor: Colors.primaryMuted,
  },
  avatarText: { ...Typography.title, color: Colors.primary },
  avatarInfo: { flex: 1 },
  receiverName: { ...Typography.title, color: Colors.textPrimary },
  receiverPlaceholder: { ...Typography.body, color: Colors.textSecondary },
  inputGroup: { marginTop: Spacing.sm },
  noteCardRequired: { borderColor: 'rgba(255, 72, 66, 0.4)' },
  requiredStar: { color: Colors.riskHigh, fontSize: 14 },
  requiredHint: { ...Typography.caption, color: Colors.riskHigh, marginTop: Spacing.sm },
  inputLabel: { ...Typography.captionMedium, color: Colors.textSecondary, marginBottom: Spacing.sm },
  input: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    ...Typography.body, color: Colors.textPrimary, borderWidth: 1, borderColor: Colors.glassBorder,
  },
  amountCard: { marginBottom: Spacing.base, alignItems: 'center', paddingVertical: Spacing.xxl },
  amountLabel: { ...Typography.captionMedium, color: Colors.textSecondary, marginBottom: Spacing.md },
  amountRow: { flexDirection: 'row', alignItems: 'center' },
  currencySign: { ...Typography.heroAmount, color: Colors.textSecondary, marginRight: Spacing.xs },
  amountInput: { ...Typography.heroAmount, color: Colors.textPrimary, minWidth: 80, textAlign: 'center' },
  presetsTitle: { ...Typography.captionMedium, color: Colors.textSecondary, marginTop: Spacing.xl, marginBottom: Spacing.md },
  presetsRow: { flexDirection: 'row', gap: Spacing.sm },
  presetBtn: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.glassBorder,
  },
  presetSafe: { borderColor: 'rgba(208, 247, 22, 0.2)' },
  presetMedium: { borderColor: 'rgba(255, 176, 32, 0.2)' },
  presetScam: { borderColor: 'rgba(255, 72, 66, 0.2)' },
  presetEmoji: { fontSize: 20, marginBottom: Spacing.xs },
  presetLabel: { ...Typography.pill },
  ctaContainer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: Spacing.lg, paddingBottom: Spacing.xxl, backgroundColor: Colors.background,
  },
  ctaBtn: { borderRadius: BorderRadius.lg, overflow: 'hidden' },
  ctaBtnDisabled: { opacity: 0.5 },
  ctaGradient: { paddingVertical: Spacing.base + 2, alignItems: 'center', justifyContent: 'center', borderRadius: BorderRadius.lg },
  ctaText: { ...Typography.button, color: Colors.textDark },
  ctaTextDisabled: { color: Colors.textSecondary },
});
