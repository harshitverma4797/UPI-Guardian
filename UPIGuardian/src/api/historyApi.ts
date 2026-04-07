import { API_CONFIG } from './apiConfig';

export interface PaymentHistoryItem {
  id: string;
  name: string;
  vpa: string;
  amount: number;
  time: string;
  safe: boolean;
  note: string;
}

export async function fetchPaymentHistory(userId: string = 'user123'): Promise<PaymentHistoryItem[]> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

    const response = await fetch(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.history}?user_id=${userId}`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Backend returned ${response.status}`);
    }

    const data = await response.json();
    return data.transactions || [];
  } catch (error) {
    console.log('⚡ Error fetching history:', error instanceof Error ? error.message : 'Unknown error');
    return [];
  }
}
