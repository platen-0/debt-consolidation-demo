import { NextRequest, NextResponse } from 'next/server';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  context: {
    debtProfile?: Array<{
      type: string;
      creditor?: string;
      balance: number;
      interestRate?: number;
      monthlyPayment?: number;
    }>;
    totalDebt?: number;
    currentStep?: number;
  };
}

const FALLBACK_RESPONSES: Record<string, string> = {
  consolidation:
    'Debt consolidation combines multiple debts into a single loan, ideally at a lower interest rate. This can simplify your payments and potentially save you money on interest over time.',
  credit:
    'Consolidating debt can temporarily affect your credit score due to the hard inquiry. However, over time it often helps by reducing your credit utilization ratio and making payments more manageable.',
  rate: "Your rate depends on your credit score, income, and debt-to-income ratio. Based on the information you've provided, we'll show you estimated rates from matched lenders in the next step.",
  settlement:
    'Debt settlement means negotiating with creditors to pay less than you owe. While it can reduce your total debt, it can significantly damage your credit score and may have tax implications.',
  default:
    "That's a great question. I'd recommend discussing the specifics with one of our matched lenders, who can give you personalized advice based on your complete financial picture.",
};

function getFallbackResponse(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('consolidat')) return FALLBACK_RESPONSES.consolidation;
  if (lower.includes('credit') && lower.includes('score'))
    return FALLBACK_RESPONSES.credit;
  if (lower.includes('rate') || lower.includes('apr') || lower.includes('interest'))
    return FALLBACK_RESPONSES.rate;
  if (lower.includes('settlement') || lower.includes('settle'))
    return FALLBACK_RESPONSES.settlement;
  return FALLBACK_RESPONSES.default;
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { messages, context } = body;

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'No messages provided' } },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (apiKey && apiKey !== 'sk-ant-...') {
      try {
        const debtContext = context.debtProfile
          ? context.debtProfile
              .map(
                (d) =>
                  `${d.creditor || d.type}: $${d.balance} at ${d.interestRate ?? 'unknown'}% APR`
              )
              .join(', ')
          : 'No debt data yet';

        const systemPrompt = `You are a helpful debt consolidation advisor on a consumer finance website. The user has ${
          context.totalDebt ? `$${context.totalDebt.toLocaleString()}` : 'some amount'
        } in debt (${debtContext}).

Be helpful, empathetic, and concise (2-4 sentences max). You can explain options but cannot guarantee rates or approval. If asked about specific lenders, say you'll show matches after a few more questions. Never provide specific financial advice — always recommend consulting with a professional. Do not use markdown formatting.`;

        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 300,
            system: systemPrompt,
            messages: messages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const responseText = data.content?.[0]?.text;
          if (responseText) {
            return NextResponse.json({ success: true, response: responseText });
          }
        }
      } catch {
        // Fall through to fallback
      }
    }

    // Fallback response
    const lastMessage = messages[messages.length - 1].content;
    const response = getFallbackResponse(lastMessage);
    return NextResponse.json({ success: true, response });
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Chat failed' } },
      { status: 500 }
    );
  }
}
