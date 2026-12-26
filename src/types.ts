export type Language = 'en' | 'ur';

export type NavSection =
  | 'dashboard'
  | 'upload'
  | 'history'
  | 'analytics'
  | 'calculator'
  | 'assistant'
  | 'settings';

export type CurrencyFormat = 'Rs.' | 'PKR';

export type DiscoProvider =
  | 'LESCO'
  | 'K-Electric'
  | 'IESCO'
  | 'MEPCO'
  | 'GEPCO'
  | 'FESCO'
  | 'PESCO'
  | 'HESCO'
  | 'SEPCO'
  | 'QESCO';

export type BillStatus = 'paid' | 'upcoming';

export interface BillBreakdown {
  energyCharges: number;
  fuelPriceAdjustment: number;
  electricityDutyAndGst: number;
  tvAndOtherFees: number;
}

export interface SampleBillRecord {
  id: string;
  monthKey: string; // e.g., '2026-11'
  monthLabelEn: string;
  monthLabelUr: string;
  shortMonthEn: string;
  shortMonthUr: string;
  unitsKwh: number;
  peakUnitsKwh: number;
  offPeakUnitsKwh: number;
  amountPkr: number;
  lateSurchargePkr: number;
  dueDateEn: string;
  dueDateUr: string;
  status: BillStatus;
  slabLabelEn: string;
  slabLabelUr: string;
  breakdown: BillBreakdown;
}

export interface ApplianceItem {
  id: string;
  nameEn: string;
  nameUr: string;
  category: 'cooling' | 'lighting' | 'kitchen' | 'utility';
  watts: number;
  hoursPerDay: number;
  quantity: number;
}

export interface AppSettings {
  language: Language;
  useSampleData: boolean;
  discoProvider: DiscoProvider;
  currencyFormat: CurrencyFormat;
  monthlyBudgetUnits: number;
}

export interface HealthResponse {
  ok: boolean;
  service: string;
  aiConfigured: boolean;
  aiStageStatus: 'planned_next_stage' | 'ready';
  timestamp: string;
}
