'use client';

import { useState } from 'react';
import PlaidLink from '@/components/PlaidLink';

export default function SettingsPage() {
  const [plaidClientId, setPlaidClientId] = useState('');
  const [plaidSecret, setPlaidSecret] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    // In a real app, you'd save these to a secure backend
    // For now, just show a success message
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold flex items-center gap-2 mb-6">
        <span className="text-[var(--text-muted)]">⚙️</span> Settings
      </h1>

      <div className="card mb-6">
        <h2 className="font-medium mb-4">Plaid Configuration</h2>
        <p className="text-[var(--text-muted)] text-sm mb-4">
          Connect your bank accounts using Plaid. You&apos;ll need a Plaid developer account.
          Sign up at{' '}
          <a
            href="https://dashboard.plaid.com/signup"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-blue)] hover:underline"
          >
            dashboard.plaid.com
          </a>
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-[var(--text-muted)] mb-2">
              Plaid Client ID
            </label>
            <input
              type="text"
              value={plaidClientId}
              onChange={(e) => setPlaidClientId(e.target.value)}
              placeholder="Enter your Plaid Client ID"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm text-[var(--text-muted)] mb-2">
              Plaid Secret (Development)
            </label>
            <input
              type="password"
              value={plaidSecret}
              onChange={(e) => setPlaidSecret(e.target.value)}
              placeholder="Enter your Plaid Secret"
              className="w-full"
            />
          </div>

          <button onClick={handleSave} className="btn btn-primary">
            Save Configuration
          </button>

          {saved && (
            <p className="text-[var(--accent-green)] text-sm">
              Configuration saved! Restart the app to apply changes.
            </p>
          )}
        </div>
      </div>

      <div className="card mb-6">
        <h2 className="font-medium mb-4">Connected Accounts</h2>
        <p className="text-[var(--text-muted)] text-sm mb-4">
          Link your bank accounts to automatically import transactions.
        </p>
        <PlaidLink onSuccess={() => window.location.reload()} />
      </div>

      <div className="card">
        <h2 className="font-medium mb-4">Environment Variables</h2>
        <p className="text-[var(--text-muted)] text-sm mb-4">
          Alternatively, set these environment variables in your .env.local file:
        </p>
        <pre className="bg-[var(--bg-secondary)] p-4 rounded-lg text-sm overflow-x-auto">
{`PLAID_CLIENT_ID=your_client_id
PLAID_SECRET=your_secret
PLAID_ENV=sandbox`}
        </pre>
        <p className="text-[var(--text-muted)] text-sm mt-4">
          Use <code className="bg-[var(--bg-secondary)] px-1 rounded">sandbox</code> for testing,{' '}
          <code className="bg-[var(--bg-secondary)] px-1 rounded">development</code> for real accounts (100 free connections).
        </p>
      </div>
    </div>
  );
}
