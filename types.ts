
export interface SplitMetric {
  label: string;
  value: string | number;
  change: number;
  prefix?: string;
  suffix?: string;
}

export interface MetricTrendPoint {
  month: string;
  value: number;
}

export interface Metric {
  label: string;
  value: string | number;
  change: number;
  prefix?: string;
  suffix?: string;
  trend: 'up' | 'down' | 'neutral';
  targetAchievement?: number;
  trendData?: MetricTrendPoint[];
  conversion?: {
    label: string;
    value: number;
    change?: number;
  };
  secondary?: {
    label: string;
    value: string | number;
    prefix?: string;
    suffix?: string;
    change?: number;
  };
  split?: {
    firstTime: SplitMetric;
    returning: SplitMetric;
  };
}

export interface FunnelData {
  name: string;
  value: number;
  fill: string;
}

export interface CohortData {
  month: string;
  size: number;
  retention: number[]; // Percentage of customers remaining
  avgGmv?: number[];   // Average GMV per user in that specific lifecycle month
  gmvRetention?: number[]; // Percentage of original GMV remaining
  ltv?: number[]; // Cumulative GMV per user
}

export interface ExperienceRating {
  category: string;
  score: number;
  benchmark: number;
  fullMark: number;
}

export type SectionType = 'headline' | 'acquisition' | 'retention' | 'loyalty' | 'experience';
