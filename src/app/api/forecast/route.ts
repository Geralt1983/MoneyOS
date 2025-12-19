import { NextRequest, NextResponse } from 'next/server';
import {
  forecastCashFlow,
  forecastCategories,
  calculateSafeToSpend,
  forecastNetWorth,
  forecastRecurring,
} from '@/lib/forecasting';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';

    switch (type) {
      case 'cashflow': {
        const days = parseInt(searchParams.get('days') || '90');
        const cashFlow = await forecastCashFlow(days);
        return NextResponse.json(cashFlow);
      }

      case 'categories': {
        const categories = await forecastCategories();
        return NextResponse.json(categories);
      }

      case 'safetospend': {
        const safeToSpend = await calculateSafeToSpend();
        return NextResponse.json(safeToSpend);
      }

      case 'networth': {
        const months = parseInt(searchParams.get('months') || '12');
        const netWorth = await forecastNetWorth(months);
        return NextResponse.json(netWorth);
      }

      case 'recurring': {
        const months = parseInt(searchParams.get('months') || '3');
        const recurring = await forecastRecurring(months);
        return NextResponse.json(recurring);
      }

      case 'all':
      default: {
        const [cashFlow, categories, safeToSpend, netWorth] = await Promise.all([
          forecastCashFlow(90),
          forecastCategories(),
          calculateSafeToSpend(),
          forecastNetWorth(12),
        ]);

        return NextResponse.json({
          cashFlow,
          categories,
          safeToSpend,
          netWorth,
        });
      }
    }
  } catch (error) {
    console.error('Error generating forecast:', error);
    return NextResponse.json(
      { error: 'Failed to generate forecast' },
      { status: 500 }
    );
  }
}
