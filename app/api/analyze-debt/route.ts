import { NextRequest, NextResponse } from 'next/server';

interface DebtEntry {
  type: string;
  balance: number;
  interestRate?: number;
  interestRateUnknown: boolean;
  monthlyPayment?: number;
}

const DEFAULT_RATES: Record<string, number> = {
  credit_card: 22.77,
  medical: 0,
  personal_loan: 11.48,
  auto: 7.18,
  student: 5.8,
  other: 15.0,
};

function getRate(debt: DebtEntry): number {
  if (debt.interestRateUnknown || debt.interestRate === undefined) {
    return DEFAULT_RATES[debt.type] ?? 15.0;
  }
  return debt.interestRate;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { debts } = body as { debts: DebtEntry[] };

    if (!debts || debts.length === 0) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'No debts provided' } },
        { status: 400 }
      );
    }

    const totalDebt = debts.reduce((s, d) => s + d.balance, 0);
    let monthlyInterest = 0;
    let totalPayment = 0;
    let weightedRate = 0;

    for (const debt of debts) {
      const rate = getRate(debt);
      monthlyInterest += debt.balance * (rate / 100 / 12);
      totalPayment += debt.monthlyPayment ?? debt.balance * (rate / 100 / 12) * 1.5;
      weightedRate += rate * (debt.balance / totalDebt);
    }

    const r = weightedRate / 100 / 12;
    const payoffMonths =
      totalPayment <= monthlyInterest
        ? 999
        : Math.ceil(-Math.log(1 - (totalDebt * r) / totalPayment) / Math.log(1 + r));

    const totalInterest = totalPayment * payoffMonths - totalDebt;

    // Consolidation estimate (fair credit range)
    const consolRate = { min: 10, max: 16 };
    const termMonths = 60;

    function calcPayment(principal: number, annualRate: number, months: number) {
      const mr = annualRate / 100 / 12;
      return principal * (mr * Math.pow(1 + mr, months)) / (Math.pow(1 + mr, months) - 1);
    }

    const minPayment = calcPayment(totalDebt, consolRate.min, termMonths);
    const maxPayment = calcPayment(totalDebt, consolRate.max, termMonths);

    return NextResponse.json({
      success: true,
      data: {
        totalDebt,
        monthlyInterest: Math.round(monthlyInterest * 100) / 100,
        annualInterest: Math.round(monthlyInterest * 12 * 100) / 100,
        currentPayoffMonths: payoffMonths,
        currentTotalInterest: Math.round(Math.max(0, totalInterest) * 100) / 100,
        consolidationEstimate: {
          rateRange: consolRate,
          paymentRange: {
            min: Math.round(Math.min(minPayment, maxPayment)),
            max: Math.round(Math.max(minPayment, maxPayment)),
          },
          savingsRange: {
            min: Math.round(Math.max(0, totalPayment - Math.max(minPayment, maxPayment))),
            max: Math.round(Math.max(0, totalPayment - Math.min(minPayment, maxPayment))),
          },
        },
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Analysis failed' } },
      { status: 500 }
    );
  }
}
