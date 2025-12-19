import { getTransactions, getRecurringTransactions, getAccounts, getCategories } from './db';
import { addDays, addMonths, startOfMonth, endOfMonth, format, differenceInDays, parseISO } from 'date-fns';

// Types for forecasting
export interface ForecastPoint {
  date: string;
  value: number;
  low: number;
  high: number;
  isProjected: boolean;
  annotations?: string[];
}

export interface CategoryForecast {
  categoryId: string;
  categoryName: string;
  icon: string;
  color: string;
  currentSpend: number;
  projectedSpend: number;
  budget: number | null;
  trend: 'up' | 'down' | 'stable';
  trendPercent: number;
  confidence: number;
}

export interface SafeToSpendData {
  amount: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  daysUntilNextIncome: number;
  projectedEndOfMonth: number;
  riskLevel: 'safe' | 'caution' | 'danger';
}

export interface CashFlowForecast {
  daily: ForecastPoint[];
  weekly: ForecastPoint[];
  monthly: ForecastPoint[];
  netChange30Days: number;
  netChange90Days: number;
}

// Helper: Calculate rolling average with outlier filtering
function calculateTrimmedAverage(values: number[], trimPercent: number = 0.05): number {
  if (values.length === 0) return 0;
  if (values.length < 5) return values.reduce((a, b) => a + b, 0) / values.length;
  
  const sorted = [...values].sort((a, b) => a - b);
  const trimCount = Math.floor(sorted.length * trimPercent);
  const trimmed = sorted.slice(trimCount, sorted.length - trimCount);
  
  return trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
}

// Helper: Calculate trend direction and magnitude
function calculateTrend(recent: number, historical: number): { direction: 'up' | 'down' | 'stable'; percent: number } {
  if (historical === 0) return { direction: 'stable', percent: 0 };
  
  const percentChange = ((recent - historical) / historical) * 100;
  
  if (Math.abs(percentChange) < 5) {
    return { direction: 'stable', percent: percentChange };
  }
  return {
    direction: percentChange > 0 ? 'up' : 'down',
    percent: percentChange,
  };
}

// Helper: Get monthly aggregates
async function getMonthlyAggregates(months: number = 6): Promise<Map<string, { income: number; expenses: number }>> {
  const endDate = new Date();
  const startDate = addMonths(endDate, -months);
  
  const transactions = await getTransactions({
    startDate: format(startDate, 'yyyy-MM-dd'),
    endDate: format(endDate, 'yyyy-MM-dd'),
  });
  
  const aggregates = new Map<string, { income: number; expenses: number }>();
  
  for (const txn of transactions) {
    const monthKey = txn.date.substring(0, 7); // YYYY-MM
    const current = aggregates.get(monthKey) || { income: 0, expenses: 0 };
    
    if (txn.amount < 0) {
      current.income += Math.abs(txn.amount);
    } else {
      current.expenses += txn.amount;
    }
    
    aggregates.set(monthKey, current);
  }
  
  return aggregates;
}

// Helper: Get category spending by month
async function getCategoryMonthlySpending(months: number = 6): Promise<Map<string, Map<string, number>>> {
  const endDate = new Date();
  const startDate = addMonths(endDate, -months);
  
  const transactions = await getTransactions({
    startDate: format(startDate, 'yyyy-MM-dd'),
    endDate: format(endDate, 'yyyy-MM-dd'),
  });
  
  // Map<categoryId, Map<monthKey, amount>>
  const spending = new Map<string, Map<string, number>>();
  
  for (const txn of transactions) {
    if (txn.amount <= 0) continue; // Only expenses
    
    const catId = txn.categoryId || 'uncategorized';
    const monthKey = txn.date.substring(0, 7);
    
    if (!spending.has(catId)) {
      spending.set(catId, new Map());
    }
    
    const catSpending = spending.get(catId)!;
    catSpending.set(monthKey, (catSpending.get(monthKey) || 0) + txn.amount);
  }
  
  return spending;
}

// ============================================
// MAIN FORECASTING FUNCTIONS
// ============================================

/**
 * Forecast recurring transactions for the next N months
 */
export async function forecastRecurring(monthsAhead: number = 3): Promise<ForecastPoint[]> {
  const recurring = await getRecurringTransactions();
  const forecast: ForecastPoint[] = [];
  const today = new Date();
  
  for (const rec of recurring) {
    if (!rec.isActive) continue;
    
    let nextDate = parseISO(rec.nextDate);
    
    // Project forward
    for (let i = 0; i < monthsAhead * (rec.frequency === 'weekly' ? 4 : 1); i++) {
      if (nextDate > addMonths(today, monthsAhead)) break;
      
      const dateStr = format(nextDate, 'yyyy-MM-dd');
      
      // Check if we already have a point for this date
      const existing = forecast.find(f => f.date === dateStr);
      if (existing) {
        existing.value += rec.amount;
        existing.low += rec.amount * 0.95;
        existing.high += rec.amount * 1.05;
        existing.annotations?.push(rec.name);
      } else {
        forecast.push({
          date: dateStr,
          value: rec.amount,
          low: rec.amount * 0.95,
          high: rec.amount * 1.05,
          isProjected: nextDate > today,
          annotations: [rec.name],
        });
      }
      
      // Advance to next occurrence
      switch (rec.frequency) {
        case 'weekly':
          nextDate = addDays(nextDate, 7);
          break;
        case 'biweekly':
          nextDate = addDays(nextDate, 14);
          break;
        case 'monthly':
          nextDate = addMonths(nextDate, 1);
          break;
        case 'yearly':
          nextDate = addMonths(nextDate, 12);
          break;
      }
    }
  }
  
  return forecast.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Forecast non-recurring (variable) spending based on trends
 */
export async function forecastVariableSpending(monthsAhead: number = 3): Promise<{
  monthly: ForecastPoint[];
  confidence: number;
}> {
  const aggregates = await getMonthlyAggregates(6);
  const monthlyExpenses = Array.from(aggregates.values()).map(a => a.expenses);
  
  // Calculate trend components
  const avg3Month = calculateTrimmedAverage(monthlyExpenses.slice(-3));
  const avg6Month = calculateTrimmedAverage(monthlyExpenses);
  const trend = calculateTrend(avg3Month, avg6Month);
  
  // Calculate standard deviation for confidence bands
  const mean = avg3Month;
  const variance = monthlyExpenses.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / monthlyExpenses.length;
  const stdDev = Math.sqrt(variance);
  
  // Confidence based on data consistency
  const coefficientOfVariation = stdDev / mean;
  const confidence = Math.max(0.5, Math.min(0.95, 1 - coefficientOfVariation));
  
  // Generate forecast points
  const forecast: ForecastPoint[] = [];
  const today = new Date();
  
  for (let i = 0; i < monthsAhead; i++) {
    const forecastDate = addMonths(today, i + 1);
    const monthKey = format(forecastDate, 'yyyy-MM');
    
    // Apply trend to projection
    const trendMultiplier = 1 + (trend.percent / 100) * (i + 1) * 0.1; // Dampen trend over time
    const projectedValue = avg3Month * trendMultiplier;
    
    // Wider bands for further projections
    const bandWidth = stdDev * (1 + i * 0.2);
    
    forecast.push({
      date: `${monthKey}-15`, // Middle of month
      value: projectedValue,
      low: projectedValue - bandWidth,
      high: projectedValue + bandWidth,
      isProjected: true,
    });
  }
  
  return { monthly: forecast, confidence };
}

/**
 * Combined cash flow forecast (recurring + variable)
 */
export async function forecastCashFlow(daysAhead: number = 90): Promise<CashFlowForecast> {
  const recurring = await forecastRecurring(3);
  const { monthly: variable } = await forecastVariableSpending(3);
  const aggregates = await getMonthlyAggregates(6);
  
  // Get historical daily spending pattern
  const transactions = await getTransactions({ limit: 500 });
  const today = new Date();
  
  // Calculate average daily non-recurring spend
  const last30Days = transactions.filter(t => {
    const txnDate = parseISO(t.date);
    return differenceInDays(today, txnDate) <= 30 && t.amount > 0;
  });
  
  const dailyAvg = last30Days.reduce((sum, t) => sum + t.amount, 0) / 30;
  
  // Build daily forecast
  const daily: ForecastPoint[] = [];
  let cumulative = 0;
  
  // Get current balance estimate
  const accounts = await getAccounts();
  const currentBalance = accounts
    .filter(a => a.type === 'depository')
    .reduce((sum, a) => sum + (a.currentBalance || 0), 0);
  
  for (let i = 0; i < daysAhead; i++) {
    const date = addDays(today, i);
    const dateStr = format(date, 'yyyy-MM-dd');
    
    // Check for recurring on this day
    const recurringOnDay = recurring.filter(r => r.date === dateStr);
    const recurringAmount = recurringOnDay.reduce((sum, r) => sum + r.value, 0);
    
    // Estimate daily variable spend (higher on weekends)
    const dayOfWeek = date.getDay();
    const weekendMultiplier = dayOfWeek === 0 || dayOfWeek === 6 ? 1.3 : 1;
    const variableAmount = dailyAvg * weekendMultiplier;
    
    const dayTotal = recurringAmount + variableAmount;
    cumulative += dayTotal;
    
    // Wider confidence bands for further out
    const uncertaintyFactor = 1 + (i / daysAhead) * 0.5;
    
    daily.push({
      date: dateStr,
      value: currentBalance - cumulative,
      low: currentBalance - cumulative * uncertaintyFactor * 1.1,
      high: currentBalance - cumulative * uncertaintyFactor * 0.9,
      isProjected: i > 0,
      annotations: recurringOnDay.flatMap(r => r.annotations || []),
    });
  }
  
  // Aggregate to weekly
  const weekly: ForecastPoint[] = [];
  for (let i = 0; i < daysAhead; i += 7) {
    const weekPoints = daily.slice(i, i + 7);
    if (weekPoints.length === 0) continue;
    
    const lastDay = weekPoints[weekPoints.length - 1];
    weekly.push({
      date: lastDay.date,
      value: lastDay.value,
      low: lastDay.low,
      high: lastDay.high,
      isProjected: lastDay.isProjected,
    });
  }
  
  // Monthly from variable forecast
  const monthly = variable;
  
  // Calculate net changes
  const netChange30Days = daily[29]?.value - daily[0]?.value || 0;
  const netChange90Days = daily[daily.length - 1]?.value - daily[0]?.value || 0;
  
  return {
    daily,
    weekly,
    monthly,
    netChange30Days,
    netChange90Days,
  };
}

/**
 * Category-level forecasting with trend analysis
 */
export async function forecastCategories(): Promise<CategoryForecast[]> {
  const categorySpending = await getCategoryMonthlySpending(6);
  const categories = await getCategories();
  const categoryMap = new Map(categories.map(c => [c.id, c]));
  
  const currentMonth = format(new Date(), 'yyyy-MM');
  const lastMonth = format(addMonths(new Date(), -1), 'yyyy-MM');
  
  const forecasts: CategoryForecast[] = [];
  
  for (const [catId, monthlyData] of categorySpending) {
    const category = categoryMap.get(catId);
    if (!category && catId !== 'uncategorized') continue;
    
    const monthlyValues = Array.from(monthlyData.values());
    const currentSpend = monthlyData.get(currentMonth) || 0;
    
    // Calculate averages
    const avg3Month = calculateTrimmedAverage(monthlyValues.slice(-3));
    const avg6Month = calculateTrimmedAverage(monthlyValues);
    
    // Trend analysis
    const trend = calculateTrend(avg3Month, avg6Month);
    
    // Project this month's final spend
    const today = new Date();
    const daysInMonth = endOfMonth(today).getDate();
    const dayOfMonth = today.getDate();
    const projectionMultiplier = daysInMonth / dayOfMonth;
    
    const projectedSpend = Math.max(currentSpend, currentSpend * projectionMultiplier * 0.8 + avg3Month * 0.2);
    
    // Confidence based on variance
    const variance = monthlyValues.reduce((sum, val) => sum + Math.pow(val - avg3Month, 2), 0) / monthlyValues.length;
    const confidence = Math.max(0.5, 1 - Math.sqrt(variance) / avg3Month);
    
    forecasts.push({
      categoryId: catId,
      categoryName: category?.name || 'Uncategorized',
      icon: category?.icon || '📦',
      color: category?.color || '#6b7280',
      currentSpend,
      projectedSpend,
      budget: category?.budget || null,
      trend: trend.direction,
      trendPercent: trend.percent,
      confidence,
    });
  }
  
  return forecasts.sort((a, b) => b.projectedSpend - a.projectedSpend);
}

/**
 * Calculate "Safe to Spend" - available money after projected expenses
 */
export async function calculateSafeToSpend(): Promise<SafeToSpendData> {
  const accounts = await getAccounts();
  const cashFlow = await forecastCashFlow(30);
  const recurring = await getRecurringTransactions();
  
  // Current available cash
  const availableCash = accounts
    .filter(a => a.type === 'depository')
    .reduce((sum, a) => sum + (a.availableBalance || a.currentBalance || 0), 0);
  
  // Upcoming bills in next 30 days
  const today = new Date();
  const upcomingBills = recurring
    .filter(r => {
      if (!r.isActive) return false;
      const nextDate = parseISO(r.nextDate);
      const daysUntil = differenceInDays(nextDate, today);
      return daysUntil >= 0 && daysUntil <= 30 && !r.isPaid;
    })
    .reduce((sum, r) => sum + r.amount, 0);
  
  // Projected variable spending (from trend)
  const { monthly, confidence } = await forecastVariableSpending(1);
  const projectedVariable = monthly[0]?.value || 0;
  
  // Safe to spend = available - upcoming bills - projected variable * safety factor
  const safetyFactor = 0.8; // Keep 20% buffer
  const safeToSpend = availableCash - upcomingBills - (projectedVariable * safetyFactor * (1 - confidence));
  
  // Find next income (negative transaction = income)
  const nextIncome = recurring.find(r => r.amount < 0 && r.isActive);
  const daysUntilNextIncome = nextIncome 
    ? differenceInDays(parseISO(nextIncome.nextDate), today)
    : 30;
  
  // End of month projection
  const endOfMonthPoint = cashFlow.daily[cashFlow.daily.length > 30 ? 30 : cashFlow.daily.length - 1];
  const projectedEndOfMonth = endOfMonthPoint?.value || availableCash;
  
  // Determine risk level
  const daysRemaining = endOfMonth(today).getDate() - today.getDate();
  const dailySafeSpend = safeToSpend / daysRemaining;
  
  let riskLevel: 'safe' | 'caution' | 'danger';
  if (safeToSpend < 0) {
    riskLevel = 'danger';
  } else if (dailySafeSpend < 50 || safeToSpend < upcomingBills * 0.5) {
    riskLevel = 'caution';
  } else {
    riskLevel = 'safe';
  }
  
  // Trend based on comparison to last period
  const lastMonthSafe = projectedEndOfMonth - availableCash;
  const trend = lastMonthSafe > 0 ? 'increasing' : lastMonthSafe < -100 ? 'decreasing' : 'stable';
  
  return {
    amount: Math.max(0, safeToSpend),
    trend,
    daysUntilNextIncome,
    projectedEndOfMonth,
    riskLevel,
  };
}

/**
 * Net worth projection with confidence bands
 */
export async function forecastNetWorth(monthsAhead: number = 12): Promise<ForecastPoint[]> {
  const accounts = await getAccounts();
  const { monthly } = await forecastVariableSpending(monthsAhead);
  const aggregates = await getMonthlyAggregates(6);
  
  // Current net worth
  let assets = 0;
  let debts = 0;
  
  for (const account of accounts) {
    const balance = account.currentBalance || 0;
    if (account.type === 'credit' || account.type === 'loan') {
      debts += Math.abs(balance);
    } else {
      assets += balance;
    }
  }
  
  const currentNetWorth = assets - debts;
  
  // Average monthly savings rate
  const monthlySavings = Array.from(aggregates.values())
    .map(a => a.income - a.expenses);
  const avgMonthlySavings = calculateTrimmedAverage(monthlySavings);
  
  // Project forward
  const forecast: ForecastPoint[] = [];
  const today = new Date();
  
  // Add historical points
  let historicalNetWorth = currentNetWorth;
  for (let i = 5; i >= 0; i--) {
    const monthDate = addMonths(today, -i);
    const monthKey = format(monthDate, 'yyyy-MM');
    const monthData = aggregates.get(monthKey);
    
    if (monthData) {
      historicalNetWorth -= (monthData.income - monthData.expenses);
    }
    
    forecast.push({
      date: format(monthDate, 'yyyy-MM-dd'),
      value: historicalNetWorth + (monthData ? monthData.income - monthData.expenses : 0),
      low: historicalNetWorth,
      high: historicalNetWorth,
      isProjected: false,
    });
  }
  
  // Add projections
  let projectedNetWorth = currentNetWorth;
  for (let i = 1; i <= monthsAhead; i++) {
    const monthDate = addMonths(today, i);
    
    // Apply savings trend with decay
    const savingsGrowth = avgMonthlySavings * (1 - i * 0.02); // Slight pessimism over time
    projectedNetWorth += savingsGrowth;
    
    // Wider bands for further out
    const uncertainty = Math.abs(avgMonthlySavings) * 0.2 * i;
    
    forecast.push({
      date: format(monthDate, 'yyyy-MM-dd'),
      value: projectedNetWorth,
      low: projectedNetWorth - uncertainty,
      high: projectedNetWorth + uncertainty,
      isProjected: true,
    });
  }
  
  return forecast;
}
