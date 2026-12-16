import { API_BASE, API_KEY } from '../config.js';

export class FatepulseRemoteError extends Error {
  readonly code: string;
  readonly status?: number;

  constructor(code: string, message: string, status?: number) {
    super(message);
    this.name = 'FatepulseRemoteError';
    this.code = code;
    this.status = status;
  }
}

const TIMEOUT_MS = 20_000;

export async function callFatepulseRemote(path: string, payload: unknown): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        ...(API_KEY ? { authorization: `Bearer ${API_KEY}` } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new FatepulseRemoteError(
      'NETWORK_UNAVAILABLE',
      `無法連接 FatePulse 雲端（${API_BASE}）：${reason}。該工具屬於雲端專業能力，需要聯網；可先在瀏覽器打開 https://fatepulse.vip 使用完整功能。`,
    );
  }

  const text = await response.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!response.ok) {
    const detail = json && typeof json === 'object' && typeof json.message === 'string' ? `：${json.message}` : '';
    throw new FatepulseRemoteError(
      `HTTP_${response.status}`,
      `FatePulse 雲端返回 ${response.status}${detail}。可在 https://fatepulse.vip 使用完整功能。`,
      response.status,
    );
  }

  if (!json || typeof json !== 'object') {
    throw new FatepulseRemoteError('INVALID_RESPONSE', 'FatePulse 雲端返回了非 JSON 響應。');
  }

  return json;
}
