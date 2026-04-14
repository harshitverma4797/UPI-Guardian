# 🚀 Real-Time UPI Fraud Detection System

## 📌 Overview
This project is a real-time fraud detection system designed to prevent UPI fraud before a transaction is completed. It analyzes transaction behavior and generates a risk score to decide whether to allow, warn, or block a transaction.

---

## ⚠️ Problem Statement
UPI fraud is rapidly increasing due to social engineering scams where users are manipulated into sending money. Current systems rely on PIN and OTP, which only authenticate users but do not evaluate transaction risk.

---

## 💡 Solution
We built a real-time fraud detection system that:
- Analyzes transaction behavior instantly
- Uses Machine Learning + rule-based logic
- Generates a risk score (0–100)

### 🔄 Decision Engine:
- ✅ Allow (Low Risk)
- ⚠️ Warn (Medium Risk)
- 🚫 Block (High Risk)

---

## 🌟 Key Features
- Real-time fraud detection  
- Intent-based analysis  
- Behavioral pattern tracking  
- Explainable alerts for users  
- Hybrid system (ML + rule-based)  

---

## 🧠 Tech Stack
- Frontend: React  
- Backend: Flask / Node.js  
- Machine Learning: Random Forest  
- Database: (MongoDB / MySQL / Firebase – whichever you used)

---

## 🏗️ Architecture
User → Frontend → Backend API → ML Model → Risk Score → Decision (Allow/Warn/Block)

---

## ⚙️ How It Works
1. User initiates a transaction  
2. Transaction data is sent to backend  
3. ML model analyzes behavior  
4. Risk score is generated  
5. System decides:
   - Allow  
   - Warn  
   - Block  

---

## 📊 Model Details
- Algorithm: Random Forest  
- Type: Supervised Learning  
- Output: Risk Score (0–100)  
- Features Used:
  - Transaction amount  
  - Time of transaction  
  - User behavior  
  - Receiver history  

---
