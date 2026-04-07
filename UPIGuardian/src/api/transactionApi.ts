import { API_CONFIG } from './apiConfig';
import {
  evaluateTransaction,
  TransactionPayload,
  RiskResult,
  RiskLevel,
} from '../engine/riskEngine';

/**
 * Response shape from the Flask backend's POST /transaction endpoint.
 */
interface BackendResponse {
  risk_score: number;
  risk_level: string;
  decision: string;
  recommended_action: string;
  reasons: string[];
  triggers: string[];
}

/**
 * Maps the backend response into the frontend's RiskResult type.
 */
function mapBackendResponse(data: BackendResponse): RiskResult {
  const riskLevel = (data.risk_level || 'LOW').toUpperCase() as RiskLevel;

  return {
    risk_score: data.risk_score,
    risk_level: riskLevel,
    triggers: data.triggers || data.reasons || [],
    recommended_action: (data.recommended_action || data.decision || 'ALLOW') as
      | 'ALLOW'
      | 'WARN'
      | 'BLOCK',
  };
}

/**
 * Analyze a transaction using the backend API.
 * Falls back to the local risk engine if the backend is unreachable.
 *
 * @returns { result, source } where source indicates 'backend' or 'local'
 */
export async function analyzeTransaction(
  payload: TransactionPayload
): Promise<{ result: RiskResult; source: 'backend' | 'local' }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

    const response = await fetch(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.transaction}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: payload.user_id,
          receiver: payload.receiver_vpa,
          receiver_vpa: payload.receiver_vpa,
          amount: payload.amount_inr,
          amount_inr: payload.amount_inr,
          note: payload.transaction_note,
          transaction_note: payload.transaction_note,
        }),
        signal: controller.signal,
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Backend returned ${response.status}`);
    }

    const data: BackendResponse = await response.json();
    return { result: mapBackendResponse(data), source: 'backend' };
  } catch (error) {
    // Backend unreachable or errored — fall back to local engine
    console.log(
      '⚡ Backend unavailable, using local risk engine:',
      error instanceof Error ? error.message : 'Unknown error'
    );

    const result = evaluateTransaction(payload);
    return { result, source: 'local' };
  }
}
