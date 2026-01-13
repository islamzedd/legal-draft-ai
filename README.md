# LegalDraftAI

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FYOUR_USERNAME%2Flegaldraft-app)

Professional legal document generation for English startups. Generate Shareholder Agreements with guided wizard flow and party-aware drafting.

## 🎯 Features

- **Guided Document Creation**: 47-question wizard with clear explanations
- **Party-Aware Drafting**: Switch between Founder and Investor perspectives
- **Three-Tier Stance System**: Aggressive 🔥, Balanced ⚖️, or Friendly 🪶
- **Professional Output**: DOCX export format
- **Cross-Reference Management**: Automatic clause numbering and references

## 🚀 Quick Start

### Deploy to Vercel (Recommended)

1. Click the "Deploy with Vercel" button above
2. Connect your GitHub account
3. Deploy! No environment variables required for basic usage

### Local Development

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/legaldraft-app.git
cd legaldraft-app

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📋 Requirements

- **Node.js**: 18.x or later
- **npm**: 9.x or later

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Document Generation | docxtemplater + PizZip |
| Validation | Zod |
| State Management | React Context |

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── generate/      # Document generation endpoint
│   │   └── validate/      # Validation endpoint
│   ├── wizard/            # Wizard page
│   └── page.tsx           # Landing page
├── components/
│   ├── ui/                # Reusable UI components
│   ├── wizard/            # Wizard-specific components
│   └── prompts/           # Prompt card components
├── data/                   # JSON data files
│   ├── prompts.json       # 47 prompt definitions
│   ├── clauseVariants.json
│   └── explanations.json
├── hooks/                  # Custom React hooks
├── lib/                    # Core business logic
│   ├── documentAssembler.ts
│   ├── docxGenerator.ts
│   ├── crossRefResolver.ts
│   └── validation/
├── templates/              # SHA template JSON files
└── types/                  # TypeScript type definitions
```

## 🔧 Environment Variables

No environment variables are required for basic deployment. Optional variables for advanced features:

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` |
| `NEXT_PUBLIC_APP_URL` | Application base URL | Auto-detected |

See `.env.example` for all available options.

## 📜 Available Scripts

```bash
# Development
npm run dev           # Start development server
npm run build         # Build for production
npm run start         # Start production server

# Code Quality
npm run lint          # Run ESLint
npm run lint:fix      # Fix ESLint issues
npm run format        # Format with Prettier
npm run typecheck     # TypeScript type checking

# Testing
npm run test          # Run tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

## 🌐 API Endpoints

### POST /api/generate

Generate a Shareholder Agreement document.

**Request Body:**
```json
{
  "responses": { "4": "Acme Ltd", "12": "2", ... },
  "perspective": "founder",
  "globalStance": "balanced",
  "stanceOverrides": {},
  "outputFormat": "docx"
}
```

**Response:** Binary file (DOCX)

### POST /api/validate

Validate wizard responses.

**Request Body:**
```json
{
  "responses": { "4": "Acme Ltd", ... }
}
```

**Response:**
```json
{
  "isValid": true,
  "errors": []
}
```

## 🚢 Deployment

### Vercel (Recommended)

**Option 1: One-Click Deploy**
1. Click the "Deploy with Vercel" button at the top of this README
2. Follow the prompts to connect your GitHub account
3. Your app will be deployed automatically

**Option 2: Manual Deploy**
1. Push this repository to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project" and import your repository
4. Click "Deploy"

### Vercel Hobby Tier Limits

This app is optimized for Vercel's free Hobby tier:
- ✅ Function execution: 10 seconds max
- ✅ Memory: 1024 MB max
- ✅ No external dependencies required

### Environment Variables on Vercel

For basic usage, no environment variables are needed. Optional:
- Go to Project Settings → Environment Variables
- Add any variables from `.env.example` as needed

## 🔒 Security

- All document generation happens server-side
- No data is stored on the server
- HTTPS enforced in production
- Security headers configured

## 📝 License

Private - All Rights Reserved

## 🤝 Contributing

This is a private project. Contact the development team for contribution guidelines.

---

Built with ❤️ by the LegalDraftAI team
