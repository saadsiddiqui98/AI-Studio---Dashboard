
import { Metric, FunnelData, CohortData, ExperienceRating, MetricTrendPoint } from './types';

const generateTrendData = (baseValue: number): MetricTrendPoint[] => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  return months.map((month, i) => {
    const variance = 0.2;
    const factor = (1 - variance) + (Math.random() * variance * 2);
    const growthBias = 1 + (i * 0.05);
    return {
      month,
      value: baseValue * factor * growthBias * (i / 5)
    };
  });
};

const generateCityMetric = (base: Metric, city: string, multiplier: number): Metric => {
  const numericValue = typeof base.value === 'string' 
    ? parseFloat(base.value.replace(/[MK$,x]/g, '')) 
    : base.value;
  
  return {
    ...base,
    label: `${city} ${base.label.replace('Total ', '')}`,
    value: typeof base.value === 'string' && base.value.endsWith('M') 
      ? (parseFloat(base.value) * multiplier).toFixed(1) + 'M'
      : typeof base.value === 'string' && base.value.endsWith('K')
      ? Math.round(parseFloat(base.value) * multiplier) + 'K'
      : (parseFloat(base.value as string) * (0.9 + Math.random() * 0.2)).toFixed(1),
    targetAchievement: base.targetAchievement ? Math.round(base.targetAchievement * (0.95 + Math.random() * 0.1)) : undefined,
    trendData: generateTrendData(numericValue * multiplier),
    split: base.split ? {
      firstTime: { 
        ...base.split.firstTime, 
        value: typeof base.split.firstTime.value === 'string' && base.split.firstTime.value.endsWith('M')
          ? (parseFloat(base.split.firstTime.value) * multiplier).toFixed(1) + 'M'
          : typeof base.split.firstTime.value === 'string' && base.split.firstTime.value.endsWith('K')
          ? Math.round(parseFloat(base.split.firstTime.value) * multiplier) + 'K'
          : (parseFloat(base.split.firstTime.value as string) * (0.9 + Math.random() * 0.2)).toFixed(1)
      },
      returning: { 
        ...base.split.returning, 
        value: typeof base.split.returning.value === 'string' && base.split.returning.value.endsWith('M')
          ? (parseFloat(base.split.returning.value) * multiplier).toFixed(1) + 'M'
          : typeof base.split.returning.value === 'string' && base.split.returning.value.endsWith('K')
          ? Math.round(parseFloat(base.split.returning.value) * multiplier) + 'K'
          : (parseFloat(base.split.returning.value as string) * (0.9 + Math.random() * 0.2)).toFixed(1)
      }
    } : undefined
  };
};

const baseMetrics: Metric[] = [
  { 
    label: 'GMV', value: '14.2M', change: 12.5, prefix: 'Rs. ', trend: 'up', targetAchievement: 98.2,
    trendData: generateTrendData(14.2),
    split: {
      firstTime: { label: 'First Time', value: '4.8M', change: 18.2, prefix: 'Rs. ' },
      returning: { label: 'Returning', value: '9.4M', change: 9.8, prefix: 'Rs. ' }
    }
  },
  { 
    label: 'Customers', value: '842K', change: 8.2, trend: 'up', targetAchievement: 104.5,
    trendData: generateTrendData(842),
    split: {
      firstTime: { label: 'First Time', value: '185K', change: 14.5 },
      returning: { label: 'Returning', value: '657K', change: 6.6 }
    }
  },
  { 
    label: 'Orders', value: '2.1M', change: 15.1, trend: 'up', targetAchievement: 92.1,
    trendData: generateTrendData(2.1),
    split: {
      firstTime: { label: 'First Time', value: '420K', change: 22.1 },
      returning: { label: 'Returning', value: '1.68M', change: 13.5 }
    }
  },
  { 
    label: 'Avg GMV/user', value: '16.8', change: -2.3, prefix: 'Rs. ', trend: 'down', targetAchievement: 88.4,
    trendData: generateTrendData(16.8),
    split: {
      firstTime: { label: 'First Time', value: '12.4', change: 5.2, prefix: 'Rs. ' },
      returning: { label: 'Returning', value: '21.2', change: -3.4, prefix: 'Rs. ' }
    }
  },
  { 
    label: 'AOV', value: '42.50', change: 4.1, prefix: 'Rs. ', trend: 'up', targetAchievement: 101.2,
    trendData: generateTrendData(42.5),
    split: {
      firstTime: { label: 'First Time', value: '38.50', change: 2.1, prefix: 'Rs. ' },
      returning: { label: 'Returning', value: '46.20', change: 4.8, prefix: 'Rs. ' }
    }
  },
  { 
    label: 'MOPU', value: '2.4', change: 1.2, suffix: 'x', trend: 'up', targetAchievement: 95.0,
    trendData: generateTrendData(2.4),
    split: {
      firstTime: { label: 'First Time', value: '1.2', change: 0.5, suffix: 'x' },
      returning: { label: 'Returning', value: '3.4', change: 2.3, suffix: 'x' }
    }
  }
];

export const headlineMetrics: Metric[] = baseMetrics.flatMap(m => [
  { ...m, label: `National ${m.label}` },
  generateCityMetric(m, 'Karachi', 0.45),
  generateCityMetric(m, 'Lahore', 0.35),
  generateCityMetric(m, 'Islamabad', 0.20)
]);

export const cityAcquisitionMetrics: Record<string, Metric[]> = {
  spend: ['National', 'Karachi', 'Lahore', 'Islamabad'].map((city, i) => ({
    label: `${city} Spend`,
    value: Math.round(250000 * (i === 0 ? 1 : i === 1 ? 0.45 : i === 2 ? 0.35 : 0.2)).toLocaleString(),
    prefix: 'Rs. ', change: 8, trend: 'up'
  })),
  clicks: ['National', 'Karachi', 'Lahore', 'Islamabad'].map((city, i) => ({
    label: `${city} Clicks`,
    value: i === 0 ? '1.2M' : '450K',
    change: 12, trend: 'up', secondary: { label: 'CPC', value: '0.21', prefix: 'Rs. ' }
  })),
  installs: ['National', 'Karachi', 'Lahore', 'Islamabad'].map((city, i) => ({
    label: `${city} Installs`,
    value: i === 0 ? '450K' : '180K',
    change: 15, trend: 'up', secondary: { label: 'CPI', value: '0.55', prefix: 'Rs. ' }
  })),
  signups: ['National', 'Karachi', 'Lahore', 'Islamabad'].map((city, i) => ({
    label: `${city} Signups`,
    value: i === 0 ? '200K' : '90K',
    change: 18, trend: 'up', secondary: { label: 'CPS', value: '1.25', prefix: 'Rs. ' }
  })),
  ftus: ['National', 'Karachi', 'Lahore', 'Islamabad'].map((city, i) => ({
    label: `${city} FTUs`,
    value: i === 0 ? '85K' : '32K',
    change: 22, trend: 'up', secondary: { label: 'CAC', value: '15.0', prefix: '$' }
  }))
};

export const channelCityData = {
  National: {
    Spend: { Google: { value: 95000, change: 8 }, Facebook: { value: 82000, change: -2 }, Meta: { value: 73000, change: 12 } },
    Clicks: { Google: { value: 450000, change: 12 }, Facebook: { value: 410000, change: 5 }, Meta: { value: 340000, change: 18 } },
    Installs: { Google: { value: 155000, change: 15 }, Facebook: { value: 148000, change: 8 }, Meta: { value: 122000, change: 20 } },
    Signups: { Google: { value: 72000, change: 18 }, Facebook: { value: 69000, change: 12 }, Meta: { value: 59000, change: 25 } },
    FTUs: { Google: { value: 31000, change: 22 }, Facebook: { value: 28500, change: 15 }, Meta: { value: 25500, change: 30 } }
  }
};

export const marketingSpendData = [
  { month: 'Jan', spend: 120000, cac: 14.5 },
  { month: 'Feb', spend: 150000, cac: 15.2 },
  { month: 'Mar', spend: 180000, cac: 14.8 },
  { month: 'Apr', spend: 200000, cac: 16.1 },
  { month: 'May', spend: 220000, cac: 15.5 },
  { month: 'Jun', spend: 250000, cac: 15.0 },
];

export const retentionCohorts: CohortData[] = [
  { month: '2024-10', size: 12450, retention: [100, 18, 21, 18, 16, 10, 9, 9, 11, 5, 10, 9, 8], avgGmv: [42, 38, 45, 43, 40, 41, 44, 42, 45, 48, 50, 52, 55], gmvRetention: [100, 22, 28, 24, 20, 14, 12, 11, 14, 8, 12, 10, 9], ltv: [42, 80, 125, 168, 208, 249, 293, 335, 380, 428, 478, 530, 585] },
  { month: '2024-11', size: 14200, retention: [100, 31, 38, 28, 18, 13, 18, 16, 17, 16, 16, 15, 16], avgGmv: [45, 48, 52, 50, 48, 49, 51, 50, 52, 55, 58, 60, 62], gmvRetention: [100, 35, 44, 32, 22, 17, 24, 20, 22, 20, 21, 20, 21], ltv: [45, 93, 145, 195, 243, 292, 343, 393, 445, 500, 558, 618, 680] },
  { month: '2024-12', size: 13800, retention: [100, 36, 26, 19, 17, 17, 11, 12, 15, 14, 13, 12, 11], avgGmv: [48, 45, 43, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60], gmvRetention: [100, 42, 32, 24, 21, 22, 15, 16, 20, 19, 18, 17, 16], ltv: [48, 93, 136, 178, 222, 268, 316, 366, 418, 472, 528, 586, 646] },
  { month: '2025-01', size: 15600, retention: [100, 27, 22, 17, 17, 14, 14, 14, 14, 16, 13, 13, 12], avgGmv: [44, 42, 41, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58], ltv: [44, 86, 127, 167, 209, 253, 299, 347, 397, 449, 503, 559, 617] },
];

export const experienceRatings: ExperienceRating[] = [
  { category: 'Assortment', score: 85, benchmark: 80, fullMark: 100 },
  { category: 'Pricing', score: 72, benchmark: 75, fullMark: 100 },
  { category: 'Delivery Speed', score: 92, benchmark: 85, fullMark: 100 },
  { category: 'Condition', score: 88, benchmark: 90, fullMark: 100 },
  { category: 'Support', score: 78, benchmark: 82, fullMark: 100 },
];

export const cxTrends = [
  { date: '2024-01', score: 78 },
  { date: '2024-02', score: 80 },
  { date: '2024-03', score: 82 },
  { date: '2024-04', score: 85 },
  { date: '2024-05', score: 83 },
  { date: '2024-06', score: 87 },
];

// New Loyalty Data
export const userSegments = [
  { name: 'Power Users', value: 12400, fill: '#10b981', description: '5+ orders/mo' },
  { name: 'Loyalists', value: 45200, fill: '#3b82f6', description: '2-4 orders/mo' },
  { name: 'Casuals', value: 125000, fill: '#6366f1', description: '1 order/mo' },
  { name: 'At Risk', value: 85400, fill: '#f43f5e', description: 'No order > 30d' },
];

export const habitFormationData = [
  { name: 'Month 1', orders_1: 85, orders_2_4: 12, orders_5_plus: 3 },
  { name: 'Month 2', orders_1: 65, orders_2_4: 25, orders_5_plus: 10 },
  { name: 'Month 3', orders_1: 45, orders_2_4: 35, orders_5_plus: 20 },
  { name: 'Month 4', orders_1: 35, orders_2_4: 40, orders_5_plus: 25 },
];

export const reactivationData = [
  { month: 'Jan', churned: 12000, reactivated: 2400 },
  { month: 'Feb', churned: 14500, reactivated: 3100 },
  { month: 'Mar', churned: 13200, reactivated: 4200 },
  { month: 'Apr', churned: 15800, reactivated: 4800 },
  { month: 'May', churned: 16200, reactivated: 5500 },
  { month: 'Jun', churned: 14800, reactivated: 6200 },
];
