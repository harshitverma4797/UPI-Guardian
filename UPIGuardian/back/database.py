import pymysql
import os

# Connect to MySQL and initialize upi_fraud_db if it doesn't exist
def get_db_connection():
    try:
        # Connect to MySQL server without selecting a DB first
        connection = pymysql.connect(
            host='localhost',
            user='root',
            password='root',
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor
        )
        with connection.cursor() as cursor:
            cursor.execute("CREATE DATABASE IF NOT EXISTS upi_fraud_db")
        connection.select_db('upi_fraud_db')
        
        # Initialize tables
        with connection.cursor() as cursor:
            # users table
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                user_id VARCHAR(50) PRIMARY KEY,
                name VARCHAR(100),
                phone VARCHAR(15),
                avg_transaction_amount FLOAT DEFAULT 1000,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """)
            # transactions table
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS transactions (
                txn_id VARCHAR(100) PRIMARY KEY,
                user_id VARCHAR(50),
                receiver_upi VARCHAR(100),
                amount FLOAT,
                note TEXT,
                hour_of_day INT,
                risk_score INT,
                decision VARCHAR(10),
                explanation TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
            )
            """)
            # frequent_contacts
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS frequent_contacts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id VARCHAR(50),
                receiver_upi VARCHAR(100),
                transaction_count INT DEFAULT 1,
                last_transacted TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
            )
            """)
            # fraud_logs
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS fraud_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                txn_id VARCHAR(100),
                user_id VARCHAR(50),
                risk_score INT,
                decision VARCHAR(10),
                explanation TEXT,
                flagged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (txn_id) REFERENCES transactions(txn_id) ON DELETE CASCADE
            )
            """)
            
            # Ensure at least one user exists for testing
            cursor.execute("""
            INSERT IGNORE INTO users (user_id, name, phone, avg_transaction_amount)
            VALUES ('user123', 'Test User', '9999999999', 1000)
            """)
        connection.commit()
        return connection
    except Exception as e:
        print(f"Error connecting to MySQL: {e}")
        return None

USING_MONGO = False
USING_MYSQL = True
