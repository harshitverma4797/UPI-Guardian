from flask import Flask, request, jsonify
from flask_cors import CORS
import datetime
import urllib.request
import json
import uuid

from database import get_db_connection, USING_MYSQL
from utils import check_new_receiver, count_recent_transactions, detect_keywords, get_txn_metrics
from fraud_engine import process_transaction

app = Flask(__name__)
CORS(app)  # Allow cross-origin requests from mobile app

@app.route('/')
def home():
    return "UPI Fraud Detection Backend Running 🚀"

@app.route('/health')
def health():
    """Health-check endpoint for the frontend to verify backend connectivity."""
    return jsonify({
        "status": "ok",
        "database": "mysql" if USING_MYSQL else "in-memory",
        "timestamp": datetime.datetime.now().isoformat()
    })

@app.route('/history', methods=['GET'])
def history():
    user_id = request.args.get('user_id', 'user123')
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database disconnected"}), 500
    
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT txn_id, receiver_upi, amount, note, risk_score, decision, timestamp
                FROM transactions
                WHERE user_id = %s
                ORDER BY timestamp DESC
                LIMIT 20
            """, (user_id,))
            rows = cursor.fetchall()
            
            history_list = []
            for row in rows:
                history_list.append({
                    "id": row["txn_id"],
                    "name": row["receiver_upi"].split('@')[0].capitalize() if '@' in row["receiver_upi"] else row["receiver_upi"],
                    "vpa": row["receiver_upi"],
                    "amount": -row["amount"], # negative since it's an outbound payment
                    "time": row["timestamp"].isoformat(),
                    "safe": row["decision"].upper() == "ALLOW",
                    "note": row["note"]
                })
            return jsonify({"transactions": history_list})
    finally:
        conn.close()


@app.route('/transaction', methods=['POST'])
def transaction():
    data = request.json

    user_id = data.get("user_id", "user123")
    receiver = data.get("receiver", data.get("receiver_vpa", ""))
    amount = data.get("amount", data.get("amount_inr", 0))
    note = data.get("note", data.get("transaction_note", ""))

    # Ensure amount is numeric
    try:
        amount = float(amount)
    except (ValueError, TypeError):
        amount = 0

    # Feature Engineering
    is_new_receiver = check_new_receiver(user_id, receiver)
    frequency = count_recent_transactions(user_id)
    keyword_flag, matched_keywords = detect_keywords(note)
    txn_count_1h, txn_count_24h, avg_amount = get_txn_metrics(user_id)

    features = {
        "amount": amount,
        "is_new_receiver": is_new_receiver,
        "frequency": frequency,
        "keyword_flag": keyword_flag,
        "matched_keywords": matched_keywords,
        "hour": datetime.datetime.now().hour,
        "avg_amount": avg_amount,
        "note": note,
    }

    # Prepare ML Payload
    amount_vs_avg_ratio = amount / avg_amount if avg_amount > 0 else (1.0 if amount > 0 else 0)
    ml_payload = {
        "amount": amount,
        "hour": datetime.datetime.now().hour,
        "is_new_receiver": is_new_receiver,
        "txn_count_1h": txn_count_1h,
        "txn_count_24h": txn_count_24h,
        "amount_vs_avg_ratio": amount_vs_avg_ratio,
        "note": note
    }

    ml_result_data = None
    try:
        req = urllib.request.Request(
            'http://localhost:5001/analyze', 
            data=json.dumps(ml_payload).encode('utf-8'), 
            headers={'Content-Type': 'application/json'}
        )
        with urllib.request.urlopen(req, timeout=2.0) as ml_response:
            ml_result_data = json.loads(ml_response.read().decode())
    except Exception as e:
        print(f"ML Engine failed or unreachable: {e}. Using Rule Engine only.")

    # Always run Rule Engine
    rule_result = process_transaction(features)
    rule_result["source"] = "rule_engine"

    if ml_result_data:
        ml_score = ml_result_data.get("risk_score", 0)
        ml_reasons = ml_result_data.get("explanation", [])

        ml_decision = (ml_result_data.get("decision") or "allow").upper()
        if ml_decision == "ALLOW":
            ml_risk_level = "LOW"
        elif ml_decision == "WARN":
            ml_risk_level = "MEDIUM"
        else:
            ml_risk_level = "HIGH"

        ml_result = {
            "risk_score": ml_score,
            "risk_level": ml_risk_level,
            "decision": ml_decision,
            "recommended_action": ml_decision,
            "reasons": ml_reasons,
            "triggers": ml_reasons,
            "source": "ml_engine"
        }

        # Use whichever engine gave the HIGHER risk score (safety first)
        if rule_result["risk_score"] >= ml_score:
            result = rule_result
            result["source"] = "rule_engine (overrode ML)"
            print(f"  Rule engine overrode ML: Rule={rule_result['risk_score']} vs ML={ml_score}")
        else:
            result = ml_result
            result["source"] = "ml_engine"
            print(f"  ML engine used: ML={ml_score} vs Rule={rule_result['risk_score']}")
    else:
        result = rule_result

    # Store transaction
    conn = get_db_connection()
    if conn:
        try:
            with conn.cursor() as cursor:
                txn_id = "TXN" + str(uuid.uuid4().hex)[:16].upper()
                cursor.execute("""
                    INSERT INTO transactions 
                    (txn_id, user_id, receiver_upi, amount, note, hour_of_day, risk_score, decision, explanation)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                """, (
                    txn_id, user_id, receiver, amount, note,
                    datetime.datetime.now().hour,
                    result["risk_score"], result["decision"],
                    ", ".join(result.get("reasons", []))
                ))
            conn.commit()
        except Exception as e:
            print("Failed to save transaction to DB:", e)
        finally:
            conn.close()

    return jsonify(result)

if __name__ == '__main__':
    print("\n🛡️  UPI Guardian Backend")
    print("   Health check: http://localhost:5000/health")
    print("   History:      GET http://localhost:5000/history?user_id=user123")
    print("   Transaction:  POST http://localhost:5000/transaction\n")
    # Call get_db_connection to initialize the connection and schema if it doesn't exist
    print("Initialize DB:")
    db_conn = get_db_connection()
    if db_conn:
        print("✅ DB Schema up to date.")
        db_conn.close()
        
    app.run(host='0.0.0.0', port=5000, debug=True, use_reloader=False)
