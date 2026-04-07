SCAM_KEYWORDS = {
    'urgency': ['urgent', 'immediately', 'asap', 'emergency', 'hurry', 'quick'],
    'kyc':     ['kyc', 'verify', 'verification', 'account blocked', 'suspended'],
    'refund':  ['refund', 'cashback', 'prize', 'won', 'lottery', 'reward'],
    'otp':     ['otp', 'pin', 'password', 'share', 'secret'],
}

def scam_keyword_score(note: str) -> dict:
    note_lower = note.lower()
    return {
        f'kw_{cat}': int(any(kw in note_lower for kw in words))
        for cat, words in SCAM_KEYWORDS.items()
    }