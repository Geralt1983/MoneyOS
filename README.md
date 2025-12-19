# Finance Dashboard (Copilot Clone)

A personal finance tracking app inspired by Copilot Money, built with Next.js and Plaid.

## Features

- 📊 **Dashboard** - Monthly spending overview, net worth tracking, upcoming bills
- 💳 **Transactions** - View and categorize all transactions
- 🏦 **Accounts** - Connect bank accounts via Plaid, view balances
- 📈 **Investments** - Track investment portfolio (coming soon)
- 🏷️ **Categories** - Budget tracking by category
- 🔄 **Recurring** - Track recurring bills and subscriptions

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Plaid (optional - app works with demo data)

1. Sign up for a Plaid account at [dashboard.plaid.com](https://dashboard.plaid.com/signup)
2. Copy `.env.example` to `.env.local`
3. Add your Plaid credentials:

```env
PLAID_CLIENT_ID=your_client_id
PLAID_SECRET=your_secret
PLAID_ENV=sandbox  # or 'development' for real bank connections
```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Banking**: Plaid API
- **Database**: JSON file storage (for simplicity)
- **Icons**: Lucide React

## Plaid Environments
- **Sandbox**: Use test credentials, no real bank data
- **Development**: Connect real banks, 100 free connections
- **Production**: Requires Plaid approval

## License

MIT - Use freely for personal projects.
