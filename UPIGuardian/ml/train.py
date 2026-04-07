import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
import joblib

np.random.seed(42)
n = 5000

df = pd.DataFrame({
    'log_amount':          np.random.normal(7, 2, n),
    'hour_of_day':         np.random.randint(0, 24, n),
    'is_new_receiver':     np.random.randint(0, 2, n),
    'txn_count_1h':        np.random.poisson(1.5, n),
    'txn_count_24h':       np.random.poisson(5, n),
    'amount_vs_avg_ratio': np.random.exponential(1.2, n),
    'kw_urgency':          np.random.randint(0, 2, n),
    'kw_kyc':              np.random.randint(0, 2, n),
    'kw_refund':           np.random.randint(0, 2, n),
    'kw_otp':              np.random.randint(0, 2, n),
})

fraud_score = (
    df['is_new_receiver'] * 0.3 +
    (df['txn_count_1h'] > 3) * 0.25 +
    df['kw_urgency'] * 0.2 +
    df['kw_kyc'] * 0.15 +
    (df['amount_vs_avg_ratio'] > 3) * 0.1
)
df['is_fraud'] = (fraud_score + np.random.normal(0, 0.1, n) > 0.5).astype(int)

FEATURES = ['log_amount','hour_of_day','is_new_receiver','txn_count_1h',
            'txn_count_24h','amount_vs_avg_ratio','kw_urgency','kw_kyc','kw_refund','kw_otp']

X, y = df[FEATURES], df['is_fraud']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestClassifier(n_estimators=100, max_depth=10, class_weight='balanced', random_state=42)
model.fit(X_train, y_train)

print(classification_report(y_test, model.predict(X_test)))
joblib.dump(model, 'fraud_model.pkl')
print("✅ Model saved as fraud_model.pkl")