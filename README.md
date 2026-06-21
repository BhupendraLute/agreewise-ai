# AgreeWise 📝🤝

> **Demystifying Legal Documents with Generative AI**

AgreeWise is a modern Next.js 16 web application designed to simplify complex legal documents—such as rental agreements, loan contracts, and terms of service—into clear, plain language. By leverage of **OpenCode Zen AI**, AgreeWise automatically identifies, parses, and presents key terms, obligations, rights, risks, and actionable tips in an intuitive dashboard.

---

## ⚡ Features

- 📂 **In-Process PDF Parsing**: Seamlessly processes PDF documents on the server using `pdf-parse-fixed`, with no external networks or files stored.
- 🤖 **AI-Powered Simplification**: Leverages the OpenCode Zen API (`model: big-pickle`) via the OpenAI SDK to break down dense legalese.
- 📑 **Structured Insights**: Automatically classifies document clauses into four key areas:
  - **Simplified Description**: A plain English translation of the clause.
  - **Obligations & Rights**: Clear callouts of what you must do vs. what you are entitled to.
  - **Risks**: Potential pitfalls categorized by severity (High, Medium, Low) alongside realistic mitigation solutions.
  - **Actionable Tips**: Quick, practical advice for dealing with specific clauses.
- 📊 **Interactive Dashboard**: Effortlessly filter and search through past agreements by date, category, or status.
- 🛡️ **Secure & Authenticated**: Integrated user authentication using NextAuth with Google, GitHub, and email/password options.
- 🌗 **Premium Responsive Design**: Sleek dark and light mode UI featuring OKLCH color palettes, smooth hover interactions, and micro-animations built with TailwindCSS 4 and Framer Motion.
- 🍪 **GDPR/Privacy Compliant**: Complete with interactive cookie preference controls, privacy policy, and terms of service.

---

## 🏗️ System Architecture & Data Flow

```
                  ┌──────────────────────┐
                  │    User Browser      │
                  └──────────┬───────────┘
                             │
                  (Upload PDF / Paste Text)
                             │
                             ▼
               ┌───────────────────────────┐
               │  POST /api/agreements...  │
               └─────────────┬─────────────┘
                             │
                     (pdf-parse-fixed)
                             │
                             ▼
               ┌───────────────────────────┐
               │    OpenCode Zen API       │
               │   (model: big-pickle)     │
               └─────────────┬─────────────┘
                             │
                   (JSON Clause Structure)
                             │
                             ▼
               ┌───────────────────────────┐
               │     MongoDB Database      │
               └───────────────────────────┘
```

### Stack Components

| Layer | Technologies Used |
|---|---|
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **Styling** | TailwindCSS 4, Shadcn/UI |
| **Animation** | Framer Motion (`motion`) |
| **Database** | MongoDB via Mongoose |
| **Auth** | NextAuth (Credentials + Google/GitHub OAuth) |
| **AI Gateway** | OpenAI SDK connecting to OpenCode Zen API |
| **File Parser** | `pdf-parse-fixed` (in-process utility) |

---

## ⚙️ Getting Started

### 1. Clone & Install

```bash
# Clone the repository
git clone https://github.com/BhupendraLute/agreewise-ai.git
cd agreewise-ai

# Install the dependencies
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root of the project and populate it with the following configuration:

```env
APP_URL=http://localhost:3000
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Authentication (NextAuth)
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXTAUTH_SECRET=your_nextauth_secret_key
NEXTAUTH_URL=http://localhost:3000

# Database Connection (MongoDB)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname

# OpenCode Zen API
OPENCODE_API_KEY=your_opencode_api_key_here
```

### 3. Run the App

Start the development server:
```bash
npm run dev
```

Build the application for production:
```bash
npm run build
```

---

## 🔒 Security & Rate Limiting

AgreeWise AI features server-side rate limits using a custom MongoDB TTL mechanism:
* **Create Agreement (`POST /api/agreements`)**: Max 5 requests/minute per authenticated user.
* **Upload PDF (`POST /api/agreements/upload`)**: Max 10 requests/minute per client IP address.
* **Sign Up (`POST /api/auth/signup`)**: Max 5 registrations/hour per client IP address.

All database operations and models enforce connection safety using a centralized MongoDB connector helper (`lib/db/mongoose.ts`).

---

## 📂 Project Structure

```
├── app/
│   ├── (auth)/             # Authentication views (signin/signup)
│   ├── api/
│   │   ├── agreements/     # Agreements CRUD and upload routes
│   │   └── auth/           # NextAuth configuration & registration
│   ├── dashboard/          # Dashboard home, agreement viewer, & uploads
│   ├── privacy/            # Privacy Policy
│   ├── terms/              # Terms of Service
│   ├── cookie-settings/    # Cookie Settings
│   ├── globals.css         # TailwindCSS 4 tokens (oklch colors)
│   └── page.tsx            # Marketing landing page
├── components/             # Reusable UI widgets and layout modules
├── hooks/                  # Upload, analysis, and chat React hooks
├── lib/                    # Mongo DB helper, Rate-limiting, & OpenCode client
├── models/                 # Mongoose schemas (Agreement, User, RateLimit)
└── proxy.ts                # Edge-runtime middleware guard
```

---

## 👩‍💻 Context for Contributors

If you are developing or contributing to AgreeWise, refer to the documentation inside `.agents/context/` for specific guidelines:
- [Architecture Details](.agents/context/architecture.md) — API mapping and data flows.
- [Rate Limiting Logic](.agents/context/rate-limiting.md) — TTL schema and rules.
- [UI Components & Design System](.agents/context/ui-components.md) — Custom styling guidelines.
- [Frontend Flows & Hooks](.agents/context/frontend-flows.md) — Hook specifications.
- [Legal Compliance Pages](.agents/context/legal-pages.md) — Privacy/Cookie structure.
