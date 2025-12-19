import { Configuration, PlaidApi, PlaidEnvironments, Products, CountryCode } from 'plaid';
import {
  createPlaidItem,
  getPlaidItemByPlaidId,
  updatePlaidItem,
  upsertAccountByPlaidId,
  upsertTransactionByPlaidId,
  deleteTransactionByPlaidId,
  getAccounts,
} from './db';

// Initialize Plaid client
const configuration = new Configuration({
  basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
      'PLAID-SECRET': process.env.PLAID_SECRET,
    },
  },
});

export const plaidClient = new PlaidApi(configuration);

// Create a link token for Plaid Link
export async function createLinkToken(userId: string): Promise<string> {
  const response = await plaidClient.linkTokenCreate({
    user: { client_user_id: userId },
    client_name: 'Copilot Clone',
    products: [Products.Transactions],
    country_codes: [CountryCode.Us],
    language: 'en',
  });
  return response.data.link_token;
}

// Exchange public token for access token and save item
export async function exchangePublicToken(publicToken: string): Promise<string> {
  const response = await plaidClient.itemPublicTokenExchange({
    public_token: publicToken,
  });

  const { access_token, item_id } = response.data;

  // Get institution info
  const itemResponse = await plaidClient.itemGet({ access_token });
  const institutionId = itemResponse.data.item.institution_id;

  let institutionName = null;
  let institutionLogo = null;
  let institutionColor = null;

  if (institutionId) {
    try {
      const instResponse = await plaidClient.institutionsGetById({
        institution_id: institutionId,
        country_codes: [CountryCode.Us],
        options: { include_optional_metadata: true },
      });
      institutionName = instResponse.data.institution.name;
      institutionLogo = instResponse.data.institution.logo || null;
      institutionColor = instResponse.data.institution.primary_color || null;
    } catch (e) {
      console.error('Failed to get institution info:', e);
    }
  }

  // Save the item
  const item = await createPlaidItem({
    plaidItemId: item_id,
    accessToken: access_token,
    institutionId: institutionId || null,
    institutionName,
    institutionLogo,
    institutionColor,
    cursor: null,
    lastSynced: null,
    status: 'active',
    errorCode: null,
  });

  // Sync accounts and transactions
  await syncAccounts(item.id, access_token, item_id, institutionId || null, institutionName, institutionLogo, institutionColor);
  await syncTransactions(item.id, access_token);

  return item.id;
}

// Sync accounts from Plaid
export async function syncAccounts(
  itemId: string,
  accessToken: string,
  plaidItemId: string,
  institutionId: string | null,
  institutionName: string | null,
  institutionLogo: string | null,
  institutionColor: string | null
): Promise<void> {
  const response = await plaidClient.accountsGet({ access_token: accessToken });

  for (const account of response.data.accounts) {
    await upsertAccountByPlaidId(account.account_id, {
      plaidAccountId: account.account_id,
      plaidItemId,
      name: account.name,
      officialName: account.official_name || null,
      type: account.type as 'depository' | 'credit' | 'investment' | 'loan' | 'other',
      subtype: account.subtype || null,
      mask: account.mask || null,
      currentBalance: account.balances.current,
      availableBalance: account.balances.available,
      creditLimit: account.balances.limit || null,
      isoCurrencyCode: account.balances.iso_currency_code || 'USD',
      institutionId,
      institutionName,
      institutionLogo,
      institutionColor,
      lastSynced: new Date().toISOString(),
    });
  }
}

// Sync transactions using the sync API
export async function syncTransactions(itemId: string, accessToken: string): Promise<void> {
  const item = await getPlaidItemByPlaidId(itemId);
  let cursor = item?.cursor || undefined;
  let hasMore = true;

  // Get account mapping
  const accounts = await getAccounts();
  const accountMap = new Map(accounts.map((a) => [a.plaidAccountId, a.id]));

  while (hasMore) {
    const response = await plaidClient.transactionsSync({
      access_token: accessToken,
      cursor,
      count: 500,
    });

    const { added, modified, removed, next_cursor, has_more } = response.data;

    // Process added transactions
    for (const transaction of added) {
      const accountId = accountMap.get(transaction.account_id);
      if (!accountId) continue;

      await upsertTransactionByPlaidId(transaction.transaction_id, {
        plaidTransactionId: transaction.transaction_id,
        accountId,
        amount: transaction.amount,
        isoCurrencyCode: transaction.iso_currency_code || 'USD',
        date: transaction.date,
        authorizedDate: transaction.authorized_date || null,
        name: transaction.name,
        merchantName: transaction.merchant_name || null,
        merchantLogo: transaction.logo_url || null,
        category: transaction.personal_finance_category?.primary || null,
        categoryId: null, // Will be mapped later
        pending: transaction.pending,
        paymentChannel: transaction.payment_channel as 'online' | 'in store' | 'other',
        isReviewed: false,
        isRecurring: false,
        recurringId: null,
        notes: null,
      });
    }

    // Process modified transactions
    for (const transaction of modified) {
      const accountId = accountMap.get(transaction.account_id);
      if (!accountId) continue;

      await upsertTransactionByPlaidId(transaction.transaction_id, {
        plaidTransactionId: transaction.transaction_id,
        accountId,
        amount: transaction.amount,
        isoCurrencyCode: transaction.iso_currency_code || 'USD',
        date: transaction.date,
        authorizedDate: transaction.authorized_date || null,
        name: transaction.name,
        merchantName: transaction.merchant_name || null,
        merchantLogo: transaction.logo_url || null,
        category: transaction.personal_finance_category?.primary || null,
        categoryId: null,
        pending: transaction.pending,
        paymentChannel: transaction.payment_channel as 'online' | 'in store' | 'other',
        isReviewed: false,
        isRecurring: false,
        recurringId: null,
        notes: null,
      });
    }

    // Process removed transactions
    for (const removed_transaction of removed) {
      await deleteTransactionByPlaidId(removed_transaction.transaction_id);
    }

    cursor = next_cursor;
    hasMore = has_more;
  }

  // Update cursor
  if (item) {
    await updatePlaidItem(item.id, {
      cursor,
      lastSynced: new Date().toISOString(),
    });
  }
}

// Refresh all items
export async function refreshAllItems(): Promise<void> {
  const { getPlaidItems } = await import('./db');
  const items = await getPlaidItems();

  for (const item of items) {
    if (item.status === 'active') {
      try {
        await syncAccounts(
          item.id,
          item.accessToken,
          item.plaidItemId,
          item.institutionId,
          item.institutionName,
          item.institutionLogo,
          item.institutionColor
        );
        await syncTransactions(item.plaidItemId, item.accessToken);
      } catch (e) {
        console.error(`Failed to sync item ${item.id}:`, e);
        await updatePlaidItem(item.id, {
          status: 'error',
          errorCode: (e as Error).message,
        });
      }
    }
  }
}

// Map Plaid categories to our categories
export function mapPlaidCategory(plaidCategory: string | null): string | null {
  if (!plaidCategory) return null;

  const mapping: Record<string, string> = {
    FOOD_AND_DRINK: 'Restaurants',
    ENTERTAINMENT: 'Entertainment',
    GENERAL_MERCHANDISE: 'Shops',
    TRANSPORTATION: 'Car',
    TRAVEL: 'Travel & Vacation',
    HOME_IMPROVEMENT: 'Home',
    MEDICAL: 'Medical',
    PERSONAL_CARE: 'Personal Care',
    GENERAL_SERVICES: 'Other',
    GOVERNMENT_AND_NON_PROFIT: 'Other',
    TRANSFER_IN: 'Transfer',
    TRANSFER_OUT: 'Transfer',
    LOAN_PAYMENTS: 'Other',
    BANK_FEES: 'Other',
    INCOME: 'Income',
    RENT_AND_UTILITIES: 'Utilities',
  };

  return mapping[plaidCategory] || 'Other';
}
