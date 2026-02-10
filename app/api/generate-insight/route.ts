import { NextRequest, NextResponse } from 'next/server';

const DEFAULT_RATES: Record<string, number> = {
  credit_card: 22.77,
  medical: 0,
  personal_loan: 11.48,
  auto: 7.18,
  student: 5.8,
  other: 15.0,
};

interface DebtEntry {
  type: string;
  creditor?: string;
  balance: number;
  interestRate?: number;
  interestRateUnknown: boolean;
  monthlyPayment?: number;
}

function getEffectiveRate(debt: DebtEntry): number {
  if (debt.interestRateUnknown || debt.interestRate === undefined) {
    return DEFAULT_RATES[debt.type] ?? 15.0;
  }
  return debt.interestRate;
}

function generateFallbackInsight(debts: DebtEntry[]): string {
  if (debts.length === 0) return 'Add your debts to get a personalized insight.';

  const sorted = [...debts].sort((a, b) => getEffectiveRate(b) - getEffectiveRate(a));
  const highest = sorted[0];
  const rate = getEffectiveRate(highest);
  const monthlyInterest = highest.balance * (rate / 100 / 12);
  const totalDebt = debts.reduce((s, d) => s + d.balance, 0);
  const totalMonthlyInterest = debts.reduce(
    (s, d) => s + d.balance * (getEffectiveRate(d) / 100 / 12),
    0
  );

  const name = highest.creditor || highest.type.replace(/_/g, ' ');
  const avgRate = debts.reduce((s, d) => s + getEffectiveRate(d) * (d.balance / totalDebt), 0);
  const annualInterest = Math.round(totalMonthlyInterest * 12);

  // Different insight templates based on scenario
  if (debts.length === 1) {
    // Single debt - focus on the rate and potential savings
    if (rate >= 20) {
      return `Your ${name} has a ${rate.toFixed(1)}% APR, which is costing you $${Math.round(monthlyInterest)}/month in interest alone. Consolidating at a lower rate could save you hundreds each year.`;
    } else if (rate >= 10) {
      return `Your ${name} at ${rate.toFixed(1)}% APR is costing you $${Math.round(monthlyInterest)}/month in interest. There may be options to reduce this rate and pay off your debt faster.`;
    } else {
      return `Your ${name} has a relatively low ${rate.toFixed(1)}% APR. Focus on paying more than the minimum to eliminate this debt faster.`;
    }
  }

  // Multiple debts - calculate the share of interest going to highest rate debt
  const interestShare = totalMonthlyInterest > 0
    ? Math.round((monthlyInterest / totalMonthlyInterest) * 100)
    : 0;
  const debtShare = totalDebt > 0
    ? Math.round((highest.balance / totalDebt) * 100)
    : 0;

  // Only mention the share comparison if the interest share is notably higher than debt share
  if (rate >= 20 && interestShare > debtShare + 10) {
    return `Your ${name} at ${rate.toFixed(1)}% accounts for ${debtShare}% of your debt but ${interestShare}% of your interest charges. Tackling this high-rate debt first could save you $${Math.round(monthlyInterest * 12)}/year.`;
  } else if (rate >= 15) {
    return `Your highest-rate debt is your ${name} at ${rate.toFixed(1)}%. With an average rate of ${avgRate.toFixed(1)}% across all debts, consolidating could lower your effective rate and save you over $${Math.round(annualInterest * 0.25)}/year in interest.`;
  } else {
    return `Across your ${debts.length} debts, you're paying an average rate of ${avgRate.toFixed(1)}%. Consolidating into a single lower-rate loan could simplify your payments and save you money on interest.`;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { debts, type } = body as { debts: DebtEntry[]; type: string };

    if (!debts || debts.length === 0) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'No debts provided' } },
        { status: 400 }
      );
    }

    // Try Claude API if key is available
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (apiKey && apiKey !== 'sk-ant-...') {
      try {
        const debtSummary = debts
          .map(
            (d: DebtEntry) =>
              `${d.creditor || d.type}: $${d.balance} at ${getEffectiveRate(d).toFixed(1)}% APR, paying $${d.monthlyPayment ?? 'minimum'}/mo`
          )
          .join('\n');

        const prompt =
          type === 'xray'
            ? `Given this debt profile:\n${debtSummary}\n\nWrite 2-3 sentences of insight for a consumer. Focus on which debt is costing them most in interest and one actionable observation. Keep it conversational and empathetic. No jargon. No markdown.`
            : `Given this debt profile:\n${debtSummary}\n\nWrite a 2-3 sentence recommendation about debt consolidation. Be specific about potential benefits. Keep it conversational. No markdown.`;

        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 200,
            messages: [{ role: 'user', content: prompt }],
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const insight = data.content?.[0]?.text;
          if (insight) {
            return NextResponse.json({ success: true, insight });
          }
        }
      } catch {
        // Fall through to fallback
      }
    }

    // Fallback: generate insight locally
    const insight = generateFallbackInsight(debts);
    return NextResponse.json({ success: true, insight });
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to generate insight' } },
      { status: 500 }
    );
  }
}
