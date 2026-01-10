# Quietly
### Anonymous AI-Powered Campus Issue Reporting System

Quietly is a privacy-first web platform that allows students to report campus issues **anonymously**.  
AI (Gemini) processes raw complaints and converts them into **clear, actionable insights** for administrators — without exposing any individual.

> **Problems should be visible. People should not.**

---

## 🔍 Problem

In campuses and institutions:
- Students fear reporting issues due to identity exposure
- Existing systems collect raw complaints, not insights
- Admins face noise, duplicates, and false urgency
- Serious issues often go unnoticed

---

## 💡 Solution

Quietly solves this by:
- Allowing **anonymous issue reporting**
- Using **AI (Gemini)** to:
  - Reject spam and fake complaints
  - Detect abuse and jokes
  - Understand issue type and severity
  - Convert text into structured data
- Showing admins **only aggregated insights**, not raw complaints

---

## ⚙️ How It Works (Flow)

1. Student submits an issue anonymously  
2. Firebase creates a temporary anonymous ID  
3. Data is sent to the Express backend  
4. Gemini AI:
   - Validates the complaint
   - Rejects nonsense or fake inputs
   - Decides category and severity
5. Issues are clustered and stored in Firestore  
6. Admin dashboard shows prioritized issues

---

## 🤖 What the AI Does

The AI:
- Filters spam (e.g. jokes, imaginary issues)
- Detects abuse or inappropriate content
- Identifies issue category (Food, WiFi, Safety, etc.)
- Assigns severity objectively (1–5)
- Clusters duplicate complaints into one issue

The AI **does not**:
- Identify students
- Store personal data
- Make decisions for admins

---

## 🔐 Privacy & Ethics

- No name, email, phone number collected
- Firebase Anonymous Authentication is used only to prevent misuse
- Anonymous ID is never shown to admin
- Admins see **issues**, not people
- Sensitive issues are handled separately

This follows **Responsible AI principles**.

---

## 🧠 Technologies Used

### Frontend
- React (Vite)
- Tailwind CSS

### Backend
- Node.js
- Express.js
- Gemini API (Google Generative AI)

### Database & Auth
- Firebase Firestore
- Firebase Anonymous Authentication
- Firebase Admin SDK

---

## 📁 Project Structure

## 📁 Project Structure

```txt
project-root/
│
├── src/                         # React frontend
│   ├── pages/
│   └── components/
│
├── server/                      # Express backend
│   ├── index.js
│   ├── .env                     # Gemini API key (not committed)
│   └── serviceAccountKey.json   # Firebase admin key (not committed)
│
├── README.nd
└── package.json
```

## 🚀 Getting Started

### 1️⃣ Clone the repository

```bash
git clone https://github.com/tanmay-mangale/Quietly.git
cd Quietly
```

### 2️⃣ Frontend setup

```bash
npm install
npm run dev
```

Runs at: http://localhost:5173

### 3️⃣ Backend setup

```bash
cd server
npm install
node index.js
```

Runs at: http://localhost:5000

### 🔑 Environment Variables

```txt
Create a .env file inside server/:
GEMINI_API_KEY=your_api_key_here