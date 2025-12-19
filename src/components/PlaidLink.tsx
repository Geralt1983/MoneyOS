'use client';

import { useCallback, useState } from 'react';
import { Plus } from 'lucide-react';

interface PlaidLinkProps {
  onSuccess?: () => void;
}

export default function PlaidLink({ onSuccess }: PlaidLinkProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Get link token
      const tokenResponse = await fetch('/api/plaid/link-token', {
        method: 'POST',
      });

      if (!tokenResponse.ok) {
        throw new Error('Failed to get link token');
      }

      const { linkToken } = await tokenResponse.json();

      // Load Plaid Link script if not already loaded
      if (!window.Plaid) {
        await loadPlaidScript();
      }

      // Open Plaid Link
      const handler = window.Plaid.create({
        token: linkToken,
        onSuccess: async (publicToken: string) => {
          try {
            const exchangeResponse = await fetch('/api/plaid/exchange-token', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ publicToken }),
            });

            if (!exchangeResponse.ok) {
              throw new Error('Failed to exchange token');
            }

            onSuccess?.();
          } catch (e) {
            setError('Failed to connect account');
            console.error(e);
          }
        },
        onExit: (err: unknown) => {
          if (err) {
            setError('Connection cancelled');
          }
        },
      });

      handler.open();
    } catch (e) {
      setError('Failed to initialize connection');
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [onSuccess]);

  return (
    <div>
      <button
        onClick={handleConnect}
        disabled={loading}
        className="btn btn-primary"
      >
        <Plus size={18} />
        {loading ? 'Connecting...' : 'Add Account'}
      </button>
      {error && (
        <p className="text-[var(--accent-red)] text-sm mt-2">{error}</p>
      )}
    </div>
  );
}

function loadPlaidScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Plaid) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.plaid.com/link/v2/stable/link-initialize.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Plaid script'));
    document.head.appendChild(script);
  });
}

// Type declaration for Plaid
declare global {
  interface Window {
    Plaid: {
      create: (config: {
        token: string;
        onSuccess: (publicToken: string, metadata: unknown) => void;
        onExit: (err: unknown, metadata: unknown) => void;
      }) => {
        open: () => void;
      };
    };
  }
}
