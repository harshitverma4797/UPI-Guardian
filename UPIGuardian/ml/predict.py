import numpy as np
import joblib
from keywords import scam_keyword_score

model = joblib.load('fraud_model.pkl')

FEATURES = ['log_amount','hour_of_day','is_new_receiver','txn_count_1h',
            'txn_count_24h','amount_vs_avg_ratio','kw_urgency','kw_kyc','kw_refund','kw_otp']

LABELS = {
    'log_amount':          'High transaction amount',
    'is_new_receiver':     'New / unknown receiver',
    'txn_count_1h':        'Too many transactions in 1 hour',
    'txn_count_24h':       'High transaction volume today',
    'amount_vs_avg_ratio': 'Amount much higher than usual',
    'kw_urgency':          'Urgency language in note',
    'kw_kyc':              'KYC-related keywords detected',
    'kw_refund':           'Fake refund/prize language',
    'kw_otp':              'OTP or password mentioned',
}

def predict(txn: dict) -> dict:
    kw = scam_keyword_score(txn.get('note', ''))
    features = {
        'log_amount':          np.log1p(txn['amount']),
        'hour_of_day':         txn['hour'],
        'is_new_receiver':     int(txn['is_new_receiver']),
        'txn_count_1h':        txn['txn_count_1h'],
        'txn_count_24h':       txn['txn_count_24h'],
        'amount_vs_avg_ratio': txn['amount_vs_avg_ratio'],
        **kw
    }

    X = np.array([[features[f] for f in FEATURES]])
    prob = model.predict_proba(X)[0][1]
    score = int(prob * 100)

    # Feature importance based explainability (no SHAP needed)
    importances = model.feature_importances_
    feature_scores = {FEATURES[i]: importances[i] * X[0][i] for i in range(len(FEATURES))}
    top_reasons = sorted(
    [(LABELS.get(f, f), v) for f, v in feature_scores.items() if v > 0],
        key=lambda x: -x[1]
    )[:3]

    return {
        'risk_score': score,
        'decision': 'allow' if score < 40 else ('warn' if score < 75 else 'block'),
        'explanation': [r[0] for r in top_reasons],
        'fraud_probability': round(float(prob), 4)
    }