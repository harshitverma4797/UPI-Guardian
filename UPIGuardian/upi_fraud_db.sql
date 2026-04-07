CREATE DATABASE upi_fraud_db;
USE upi_fraud_db;
 
-- Users table
CREATE TABLE users (
    user_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100),
    phone VARCHAR(15),
    avg_transaction_amount FLOAT DEFAULT 1000,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
 
-- Transactions table
CREATE TABLE transactions (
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
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
 
-- Frequent contacts table
CREATE TABLE frequent_contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(50),
    receiver_upi VARCHAR(100),
    transaction_count INT DEFAULT 1,
    last_transacted TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
 
-- Fraud logs table
CREATE TABLE fraud_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    txn_id VARCHAR(100),
    user_id VARCHAR(50),
    risk_score INT,
    decision VARCHAR(10),
    explanation TEXT,
    flagged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (txn_id) REFERENCES transactions(txn_id)
);
 
-- Test user (for testing purposes)
INSERT INTO users (user_id, name, phone, avg_transaction_amount)
VALUES ('user123', 'Test User', '9999999999', 1000);