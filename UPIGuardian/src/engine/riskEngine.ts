export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface RiskResult {
  risk_score: number;
  risk_level: RiskLevel;
  triggers: string[];
  recommended_action: 'ALLOW' | 'WARN' | 'BLOCK';
}

export interface TransactionPayload {
  user_id: string;
  receiver_vpa: string;
  amount_inr: number;
  transaction_note: string;
  timestamp: string;
}

// Known safe VPAs (demo "happy path")
const SAFE_VPAS: Record<string, { name: string; score: number }> = {
  'merchant@upi': { name: 'Amazon India', score: 8 },
  'shopkeeper@upi': { name: 'Local Kirana Store', score: 12 },
  'friend@upi': { name: 'Rahul Sharma', score: 15 },
  'electricity@upi': { name: 'BSES Yamuna', score: 10 },
};

// Known scam VPAs (demo "scam path")
const SCAM_VPAS: Record<string, { name: string; score: number }> = {
  'unknown@upi': { name: 'Unknown User', score: 88 },
  'prize@upi': { name: 'PRIZE WINNER', score: 92 },
  'refund@upi': { name: 'REFUND DESK', score: 85 },
  'support@upi': { name: 'Customer Support', score: 78 },
};

// Scam keywords for NLP detection
const SCAM_KEYWORDS = [
  'urgent', 'refund', 'lottery', 'prize', 'winner',
  'otp', 'verification', 'blocked', 'suspended',
  'immediately', 'last chance', 'hurry', 'act now', 'penalty',
  'customs', 'clearance', 'kyc',
  'cashback', 'reward',
];

// Only flagged when NO safe context is present
const CONTEXT_SENSITIVE_KEYWORDS = [
  'fee', 'tax', 'registration', 'insurance', 'loan', 'emi', 'confirm',
];

// Legitimate transaction context words
const SAFE_CONTEXT_WORDS = [
  'college', 'university', 'school', 'tuition', 'semester', 'admission',
  'hostel', 'exam', 'course', 'coaching', 'institute', 'academy',
  'rent', 'electricity', 'water', 'gas', 'broadband', 'internet', 'wifi',
  'maintenance', 'society', 'apartment', 'flat',
  'bill', 'recharge', 'mobile', 'phone', 'dth', 'subscription',
  'hospital', 'doctor', 'medicine', 'pharmacy', 'clinic', 'medical',
  'grocery', 'vegetables', 'food', 'milk', 'petrol', 'diesel', 'fuel',
  'travel', 'ticket', 'flight', 'train', 'bus', 'cab',
  'salary', 'stipend', 'investment', 'mutual fund', 'sip',
  'birthday', 'gift', 'wedding', 'donation', 'temple', 'charity',
  'friend', 'family', 'brother', 'sister', 'mom', 'dad',
];

function hasSafeContext(note: string): boolean {
  const lower = note.toLowerCase();
  return SAFE_CONTEXT_WORDS.some(w => lower.includes(w));
}

function detectKeywords(note: string): string[] {
  const lower = note.toLowerCase();
  const safe = hasSafeContext(note);
  const matched = SCAM_KEYWORDS.filter(kw => lower.includes(kw));
  if (!safe) {
    matched.push(...CONTEXT_SENSITIVE_KEYWORDS.filter(kw => lower.includes(kw)));
  }
  return matched;
}

function getRiskLevel(score: number): RiskLevel {
  if (score <= 30) return 'LOW';
  if (score <= 65) return 'MEDIUM';
  return 'HIGH';
}

function getAction(level: RiskLevel): 'ALLOW' | 'WARN' | 'BLOCK' {
  switch (level) {
    case 'LOW': return 'ALLOW';
    case 'MEDIUM': return 'WARN';
    case 'HIGH': return 'BLOCK';
  }
}

export function evaluateTransaction(payload: TransactionPayload): RiskResult {
  const triggers: string[] = [];
  let score = 25; // baseline
  const safeContext = hasSafeContext(payload.transaction_note);

  // 1. Check known VPAs
  const safeVpa = SAFE_VPAS[payload.receiver_vpa.toLowerCase()];
  const scamVpa = SCAM_VPAS[payload.receiver_vpa.toLowerCase()];

  if (safeVpa) {
    score = safeVpa.score;
    const level = getRiskLevel(score);
    return {
      risk_score: score,
      risk_level: level,
      triggers: [],
      recommended_action: getAction(level),
    };
  }

  if (scamVpa) {
    score = scamVpa.score;
    triggers.push('⚠️ First-time interaction with unknown receiver');
  }

  // 2. Keyword NLP scan
  const detectedKeywords = detectKeywords(payload.transaction_note);
  if (detectedKeywords.length > 0 && !safeContext) {
    score += detectedKeywords.length * 12;
    triggers.push(
      `Keyword Match: "${detectedKeywords.join('", "')}"`
    );
  }

  // 3. Amount anomaly
  const AVERAGE_AMOUNT = 500;
  if (safeContext) {
    // Legitimate context — minimal amount penalty
    if (payload.amount_inr > 50000) {
      score += 10;
      triggers.push(`Large payment: ₹${payload.amount_inr.toLocaleString()} (context looks legitimate)`);
    }
  } else {
    if (payload.amount_inr > AVERAGE_AMOUNT * 5) {
      score += 20;
      triggers.push(
        `Amount anomaly: ₹${payload.amount_inr.toLocaleString()} is ${Math.round(payload.amount_inr / AVERAGE_AMOUNT)}x higher than usual`
      );
    } else if (payload.amount_inr > AVERAGE_AMOUNT * 2) {
      score += 10;
      triggers.push(
        `Elevated amount: ₹${payload.amount_inr.toLocaleString()} is above typical range`
      );
    }
  }

  // 4. Time-of-day check
  const hour = new Date(payload.timestamp).getHours();
  if (hour >= 0 && hour < 6) {
    score += 10;
    triggers.push('Unusual time: Transaction initiated between 12 AM - 6 AM');
  }

  // 5. Unknown VPA (first-time receiver)
  if (!safeVpa && !scamVpa) {
    if (safeContext) {
      score += 5;
      triggers.push('New receiver (legitimate context detected)');
    } else {
      score += 15;
      triggers.push('New receiver: First transaction to this VPA');
    }
  }

  // Cap score at 100
  score = Math.min(score, 100);

  const level = getRiskLevel(score);

  return {
    risk_score: score,
    risk_level: level,
    triggers,
    recommended_action: getAction(level),
  };
}

// Helper for demo presets
export const DEMO_PRESETS = {
  safe: {
    receiver_name: 'Amazon India',
    receiver_vpa: 'merchant@upi',
    amount: '499',
    note: 'Monthly subscription',
  },
  medium: {
    receiver_name: 'New Contact',
    receiver_vpa: 'newuser@upi',
    amount: '2500',
    note: 'Payment for services',
  },
  scam: {
    receiver_name: 'Unknown User',
    receiver_vpa: 'unknown@upi',
    amount: '15000',
    note: 'Urgent refund fee',
  },
} as const;

export function getReceiverName(vpa: string): string {
  const safe = SAFE_VPAS[vpa.toLowerCase()];
  if (safe) return safe.name;
  const scam = SCAM_VPAS[vpa.toLowerCase()];
  if (scam) return scam.name;
  return vpa.split('@')[0] || 'Unknown';
}
