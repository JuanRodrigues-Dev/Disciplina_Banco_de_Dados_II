import type { CreatePoiPayload, Poi, PoiCategory, UpdatePoiPayload } from '@/types/poi.types';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/$/, '');

interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, string[]>;
  };
  message?: string;
  mensagem?: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let errorMessage = `Erro na requisição (${response.status})`;
    try {
      const body = (await response.json()) as ApiErrorBody;
      errorMessage = body.error?.message || body.message || body.mensagem || errorMessage;
    } catch {
      // Ignore non-JSON error body
    }
    throw new Error(errorMessage);
  }

  return (await response.json()) as T;
}

export function fetchPois(options?: { tipo?: PoiCategory; signal?: AbortSignal }): Promise<Poi[]> {
  const params = new URLSearchParams();
  if (options?.tipo) {
    params.set('tipo', options.tipo);
  }
  const query = params.toString();
  return request<Poi[]>(`/pois${query ? `?${query}` : ''}`, { signal: options?.signal });
}

export function searchPoisByText(text: string, signal?: AbortSignal): Promise<Poi[]> {
  return request<Poi[]>(`/pois/text/${encodeURIComponent(text.trim())}`, { signal });
}

export function createPoiRequest(payload: CreatePoiPayload): Promise<Poi> {
  return request<Poi>('/pois', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updatePoiRequest(id: string, payload: UpdatePoiPayload): Promise<Poi> {
  return request<Poi>(`/pois/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deletePoiRequest(id: string): Promise<{ mensagem: string }> {
  return request<{ mensagem: string }>(`/pois/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
