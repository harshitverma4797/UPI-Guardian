import datetime
from database import get_db_connection

def check_new_receiver(user_id, receiver):
    conn = get_db_connection()
    if not conn:
        return 0
    try:
        with conn.cursor() as cursor:
            cursor.execute('''
                SELECT 1 FROM frequent_contacts 
                WHERE user_id = %s AND receiver_upi = %s
            ''', (user_id, receiver))
            result = cursor.fetchone()
            return 1 if not result else 0
    finally:
        conn.close()

def count_recent_transactions(user_id):
    conn = get_db_connection()
    if not conn:
        return 0
    now = datetime.datetime.now()
    last_2_min = now - datetime.timedelta(minutes=2)
    try:
        with conn.cursor() as cursor:
            cursor.execute('''
                SELECT COUNT(*) as count FROM transactions 
                WHERE user_id = %s AND timestamp >= %s
            ''', (user_id, last_2_min))
            result = cursor.fetchone()
            return result['count'] if result else 0
    finally:
        conn.close()

def detect_keywords(note):
    from fraud_engine import SCAM_KEYWORDS, CONTEXT_SENSITIVE_KEYWORDS, has_safe_context
    if not note:
        return 0, []
    lower = note.lower()
    safe = has_safe_context(note)

    # Always check hard scam keywords
    matched = [kw for kw in SCAM_KEYWORDS if kw in lower]

    # Only add context-sensitive keywords if there's NO safe context
    if not safe:
        matched += [kw for kw in CONTEXT_SENSITIVE_KEYWORDS if kw in lower]

    return (1 if matched else 0), matched

def get_txn_metrics(user_id):
    conn = get_db_connection()
    if not conn:
        return 0, 0, 0.0
    now = datetime.datetime.now()
    last_1h = now - datetime.timedelta(hours=1)
    last_24h = now - datetime.timedelta(hours=24)
    
    try:
        with conn.cursor() as cursor:
            cursor.execute('''
                SELECT 
                    SUM(CASE WHEN timestamp >= %s THEN 1 ELSE 0 END) as txn_count_1h,
                    SUM(CASE WHEN timestamp >= %s THEN 1 ELSE 0 END) as txn_count_24h,
                    AVG(amount) as avg_amount
                FROM transactions
                WHERE user_id = %s
            ''', (last_1h, last_24h, user_id))
            result = cursor.fetchone()
            
            if result:
                txn_count_1h = result['txn_count_1h'] or 0
                txn_count_24h = result['txn_count_24h'] or 0
                avg_amount = result['avg_amount'] or 0.0
                return int(txn_count_1h), int(txn_count_24h), float(avg_amount)
            return 0, 0, 0.0
    finally:
        conn.close()