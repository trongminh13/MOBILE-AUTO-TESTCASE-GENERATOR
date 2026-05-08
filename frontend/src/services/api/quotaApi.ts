import api from './client';

export interface QuotaSummary {
  planId: string;
  status: 'active' | 'quota_exceeded' | 'suspended';
  creditsUsed: number;
  creditsTotal: number;
  creditsRemaining: number;
  periodStart: string | null;
  periodEnd: string | null;
  usage30d: number;
}

export async function getQuotaSummary(): Promise<QuotaSummary> {
  const res = await api.get<{ status: string; data: QuotaSummary }>('/quota');
  return res.data.data;
}
