# 🕵️ Lost & Found Detective

### Don't search for what's found. Let AI investigate what you've lost.

## 🌐 Important Links

| Resource                 | Link                                                      |
| ------------------------ | --------------------------------------------------------- |
| 🚀 Live Application      | (https://find-case-solve.base44.app) 
| 💼 LinkedIn Project Post |        
| 💻 Source Code           | (https://github.com/msuhail6169/PromptWars)                                           |

---

## 💡 About the Project

Lost & Found Detective is an AI-powered, privacy-first platform designed to transform how lost belongings are identified and recovered in educational institutions, campuses, public spaces and large events.

Traditional Lost & Found systems require people to manually browse through lists of reported items, search multiple groups or contact administrators individually.

We take a completely different approach.

**Instead of asking people to search for found items, we let AI investigate what they have lost.**

Users simply describe their missing belongings through a conversational interface. The AI independently investigates the private Lost & Found database, analyses descriptions and images, identifies potential matches, verifies ownership and coordinates recovery.

The platform acts as an intelligent bridge between people who lose belongings and people who find them.

## 🎯 The Problem

Traditional Lost & Found systems face several challenges:

- Manual searching through hundreds of reported items.
- Disconnected lost and found reports.
- Difficulty identifying visually similar belongings.
- False ownership claims and fraudulent recovery attempts.
- Lack of automated notifications and follow-ups.
- Privacy concerns when displaying personal belongings publicly.

## 🚀 Our Solution

Lost & Found Detective introduces an intelligent investigation system that automates the entire recovery journey.

Rather than exposing found-item records publicly, the system allows users to interact with an AI detective.

The AI:

1. Understands natural-language descriptions.
2. Analyses uploaded item photographs.
3. Searches private Lost & Found records.
4. Compares visual and descriptive characteristics.
5. Identifies and ranks potential matches.
6. Initiates ownership verification.
7. Coordinates secure item recovery.

## ✨ Key Features

### 🧠 1. Conversational AI Detective

Users can describe their missing belongings naturally without completing complicated forms.

The AI extracts relevant information, asks follow-up questions and initiates investigations.

### 📸 2. AI-Powered Image Intelligence

Users can upload reference photographs of lost or found belongings.

The vision system analyses:

- Object category.
- Visible colours.
- Shape and appearance.
- Brands and labels.
- Distinctive visual characteristics.

### 🔍 3. Intelligent Matching Engine

The matching engine evaluates multiple signals:

- Description similarity.
- Category compatibility.
- Colour compatibility.
- Visual characteristics.
- Image analysis.
- Location compatibility.
- Time compatibility.

Potential matches are ranked using explainable evidence rather than relying on simple keyword searches.

### 🔐 4. Privacy-First Architecture

Users cannot publicly browse the found-item database.

The AI accesses authorised records through server-side operations and returns only relevant, privacy-safe potential matches.

### 🛡️ 5. Intelligent Ownership Verification

Potential matches are not automatically treated as confirmed ownership.

The system uses private identifying characteristics to conduct verification.

Suspicious or uncertain claims can be escalated for administrator review.

### 🤖 6. Multi-Agent AI Collaboration

The platform is designed around five specialised agents:

| Agent              | Responsibility                                                     |
| ------------------ | ------------------------------------------------------------------ |
| Intake Agent       | Understands user descriptions and extracts structured information. |
| Vision Agent       | Analyses uploaded photographs and visual characteristics.          |
| Detective Agent    | Searches records and identifies potential matches.                 |
| Verification Agent | Conducts ownership verification.                                   |
| Recovery Agent     | Coordinates notifications and recovery workflows.                  |

These agents collaborate through a coordinated investigation workflow.

### 📂 7. Investigation & Case Management

Every investigation receives a unique case ID.

Users can track investigation progress, potential matches, verification and recovery status.

### 🖥️ 8. Administrator Dashboard

Administrators can manage:

- Lost and found reports.
- Potential matches.
- Ownership verification.
- Suspicious claims.
- Recovery requests.
- Case statuses.

---

## 🔄 How It Works

```text
          HUMAN
            |
            ▼
     DESCRIBE LOST ITEM
            |
            ▼
       INTAKE AGENT
            |
            ▼
       VISION AGENT
            |
            ▼
      DETECTIVE AGENT
            |
            ▼
    PRIVATE DATABASE SEARCH
            |
            ▼
     POTENTIAL MATCH FOUND
            |
            ▼
    VERIFICATION AGENT
            |
            ▼
     ADMINISTRATOR REVIEW
            |
            ▼
       RECOVERY AGENT
            |
            ▼
        CASE SOLVED!
```

## 🛠️ Technology Stack

| Component          | Technology                                                       |
| ------------------ | ---------------------------------------------------------------- |
| Frontend           | React.js                                                         |
| Build Tool         | Vite                                                             |
| Styling            | Tailwind CSS                                                     |
| Backend            | Node.js + Express                                                |
| Database           | JSON-based local persistence (replaceable with managed database) |
| Image Storage      | Local upload storage (replaceable with private cloud storage)    |
| AI Integration     | Google Gemini API                                                |
| Image Intelligence | Gemini Vision                                                    |
| Agent Workflow     | Custom Multi-Agent Orchestration                                 |
| Icons              | Lucide React                                                     |

## 📁 Project Structure

```text
lost-found-detective/
│
├── base44/
│   ├── AGENTS.md
│   ├── agents.server.js
│   └── entities.md
│
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── api.js
│   └── styles.css
│
├── server/
│   ├── index.js
│   ├── store.js
│   ├── matching.js
│   ├── workflow.js
│   └── uploads/
│
├── package.json
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
├── jsconfig.json
├── .env.example
├── .gitignore
├── AGENTS.md
├── CLAUDE.md
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

- Node.js 20+
- npm
- Google Gemini API key (optional for AI image analysis)

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project

```bash
cd lost-found-detective
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file using `.env.example`.

```env
PORT=4000
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
ADMIN_TOKEN=your_secure_admin_token
APP_ORIGIN=http://localhost:5173
```

Keep API keys and administrative credentials private.

### 5. Start the Application

```bash
npm run dev
```



---

## 🔒 Privacy & Security

Privacy is a fundamental part of this project.

Our approach includes:

- Private found-item records.
- Server-side AI processing.
- Restricted administrator access.
- Private ownership verification details.
- Limited verification attempts.
- Protected administrative operations.
- No public found-item gallery.

**The system prioritises verifying ownership before facilitating the return of belongings.**

Note: The included local implementation is a development foundation. Production deployment requires authenticated user ownership checks, protected image storage, persistent managed database permissions and stronger verification controls.

## 🌟 Our Innovation

Traditional Lost & Found:

```text
Browse Items → Search Manually → Claim Item
```

Lost & Found Detective:

```text
Describe Item → AI Investigates → Verify Ownership → Recover Item
```

We are transforming Lost & Found from a manual searching process into an intelligent, autonomous investigation workflow.

## 🎯 Vision

Our vision is to make recovering lost belongings effortless, intelligent and secure.

Although initially designed for educational institutions and campuses, the platform can be extended to:

- Universities and colleges.
- Airports and railway stations.
- Shopping malls.
- Corporate offices.
- Public events.
- Hotels and conference centres.

We believe technology should not make people search harder. It should make finding things easier.

---

## 👨‍💻 Built With Innovation

Developed as an AI-focused hackathon project exploring:

- Agentic AI.
- Image Intelligence.
- Semantic Matching.
- Automation.
- Privacy-First System Design.
- Human-AI Collaboration.

### ⭐ Support the Project

If you find this project interesting, consider giving this repository a ⭐ on GitHub.

**Lost & Found Detective — Every lost item deserves a way home.** 🔍
