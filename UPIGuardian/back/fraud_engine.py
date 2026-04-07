import datetime


# ── Scam keywords ───────────────────────────────────────────────────────
# These only trigger when NOT accompanied by safe context words.
SCAM_KEYWORDS = [
    "urgent", "refund", "lottery", "prize", "winner",
    "otp", "verification", "blocked", "suspended",
    "immediately", "last chance", "hurry", "act now", "penalty",
    "customs", "clearance", "kyc",
    "cashback", "reward",
]

# Generic words that are scammy ONLY without safe context
CONTEXT_SENSITIVE_KEYWORDS = [
    "fee", "tax", "registration", "insurance", "loan", "emi", "confirm",
]

# If ANY of these words appear in the note, the transaction is likely
# legitimate (college fees, rent, electricity bill, etc.)
SAFE_CONTEXT_WORDS = [
    # Education
    "college", "university", "school", "tuition", "semester", "admission",
    "hostel", "exam", "course", "coaching", "institute", "academy",
    # Housing & utilities
    "rent", "electricity", "water", "gas", "broadband", "internet", "wifi",
    "maintenance", "society", "apartment", "flat",
    # Bills & subscriptions
    "bill", "recharge", "mobile", "phone", "dth", "subscription",
    "netflix", "spotify", "amazon", "flipkart", "swiggy", "zomato",
    # Medical
    "hospital", "doctor", "medicine", "pharmacy", "clinic", "medical",
    "health", "treatment", "surgery", "dental",
    # Daily life
    "grocery", "vegetables", "food", "milk", "petrol", "diesel", "fuel",
    "travel", "ticket", "flight", "train", "bus", "cab", "uber", "ola",
    # Financial (legitimate)
    "salary", "stipend", "investment", "mutual fund", "sip", "fd",
    "deposit", "savings", "premium", "installment",
    # Personal
    "birthday", "gift", "wedding", "donation", "temple", "church",
    "mosque", "charity", "friend", "family", "brother", "sister",
    "mom", "dad", "papa", "mummy",
]


def has_safe_context(note):
    """Check if the note contains words indicating a legitimate transaction."""
    if not note:
        return False
    lower = note.lower()
    return any(word in lower for word in SAFE_CONTEXT_WORDS)


def detect_scam_keywords(note):
    """
    Return list of matched scam keywords, considering safe context.
    If safe context is detected, context-sensitive keywords are ignored.
    """
    if not note:
        return []
    lower = note.lower()
    safe = has_safe_context(note)

    # Always check hard scam keywords
    matched = [kw for kw in SCAM_KEYWORDS if kw in lower]

    # Only add context-sensitive keywords if there's NO safe context
    if not safe:
        matched += [kw for kw in CONTEXT_SENSITIVE_KEYWORDS if kw in lower]

    return matched


def calculate_risk(features):
    """
    Calculate a risk score (0-100) from transaction features.
    Returns (score, reasons) tuple.
    """
    score = 0
    reasons = []
    amount = features.get("amount", 0)
    note = features.get("note", "")
    safe_context = has_safe_context(note)

    # ── 1. Amount analysis ──────────────────────────────────────────
    # If safe context is present, reduce amount penalty significantly
    if safe_context:
        # Large legitimate payments (college fees, rent, etc.) get minimal penalty
        if amount >= 50000:
            score += 10
            reasons.append(f"Large payment: ₹{amount:,.0f} (context looks legitimate)")
        # No penalty for amounts below 50K with safe context
    else:
        if amount >= 25000:
            score += 35
            reasons.append(f"Very high amount: ₹{amount:,.0f} is unusually large")
        elif amount >= 10000:
            score += 25
            reasons.append(f"High amount: ₹{amount:,.0f} exceeds typical transaction range")
        elif amount >= 5000:
            score += 15
            reasons.append(f"Elevated amount: ₹{amount:,.0f} is above average spending")
        elif amount >= 2000:
            score += 8
            reasons.append(f"Above-average amount: ₹{amount:,.0f}")

    # ── 2. New receiver ─────────────────────────────────────────────
    if features.get("is_new_receiver"):
        if safe_context:
            score += 10  # Reduced penalty when context is legitimate
            reasons.append("New receiver (legitimate context detected)")
        else:
            score += 25
            reasons.append("⚠️ First-time interaction with unknown receiver")

    # ── 3. Transaction frequency (velocity) ─────────────────────────
    frequency = features.get("frequency", 0)
    if frequency >= 5:
        score += 25
        reasons.append(f"Unusual velocity: {frequency} transactions in the last 2 minutes")
    elif frequency >= 3:
        score += 15
        reasons.append(f"Elevated velocity: {frequency} recent transactions detected")

    # ── 4. Keyword detection ────────────────────────────────────────
    keyword_flag = features.get("keyword_flag", 0)
    matched_keywords = features.get("matched_keywords", [])
    if keyword_flag and matched_keywords:
        if safe_context:
            # Don't penalize keywords when safe context is present
            pass
        else:
            kw_score = min(len(matched_keywords) * 12, 30)
            score += kw_score
            reasons.append(f'Suspicious keywords detected: "{", ".join(matched_keywords)}"')

    # ── 5. Time-of-day check ────────────────────────────────────────
    hour = features.get("hour", datetime.datetime.now().hour)
    if 0 <= hour < 6:
        score += 12
        reasons.append("Unusual time: Transaction initiated between 12 AM – 6 AM")

    # ── 6. Amount vs average ratio ──────────────────────────────────
    avg_amount = features.get("avg_amount", 0)
    if avg_amount > 0 and amount > 0 and not safe_context:
        ratio = amount / avg_amount
        if ratio >= 5:
            score += 20
            reasons.append(f"Amount anomaly: {ratio:.1f}x higher than your usual transactions")
        elif ratio >= 2:
            score += 10
            reasons.append(f"Amount is {ratio:.1f}x your typical spending")

    return min(score, 100), reasons


def get_risk_level(risk):
    """Maps numeric risk score to a risk level string."""
    if risk <= 30:
        return "LOW"
    elif risk <= 65:
        return "MEDIUM"
    else:
        return "HIGH"


def take_decision(risk):
    """Maps numeric risk score to a decision."""
    if risk <= 30:
        return "ALLOW"
    elif risk <= 65:
        return "WARN"
    else:
        return "BLOCK"


def process_transaction(features):
    """Full pipeline: score → level → decision → reasons."""
    risk, reasons = calculate_risk(features)
    decision = take_decision(risk)
    risk_level = get_risk_level(risk)

    return {
        "risk_score": risk,
        "risk_level": risk_level,
        "decision": decision,
        "recommended_action": decision,
        "reasons": reasons,
        "triggers": reasons,
    }