// ==============================================================================
// AETHRA — Shared Calculation Engine
// High-precision physics derating, statutory GST blending, and CPM scheduling
// ==============================================================================

import { getEffectiveSolarGstRate, ENGINEERING_CLIMATIC_BOUNDS } from '../../configuration/dist/index.js';

// ------------------------------------------------------------------------------
// 1. Solar Sizing & Financial ROI
// ------------------------------------------------------------------------------

export interface SolarEstimateInput {
  sanctionedLoadKw: number;
  monthlyBillInr: number;
  averageTariffInrPerKwh: number;
  usableRoofAreaSqFt: number;
}

export interface SolarEstimateOutput {
  recommendedCapacityKw: number;
  estimatedAnnualGenerationKwh: number;
  estimatedAnnualSavingsInr: number;
  estimatedSystemCostInr: number;
  simplePaybackYears: number;
  isCapacityPermissible: boolean; // Must not exceed sanctioned load
  requiredRoofAreaSqFt: number;
}

export function calculateSolarEstimates(input: SolarEstimateInput): SolarEstimateOutput {
  const { sanctionedLoadKw, monthlyBillInr, averageTariffInrPerKwh, usableRoofAreaSqFt } = input;
  
  // Rule of thumb in India: 1 kWp requires ~80-100 sq.ft shadow-free area
  const areaBoundedCapacityKw = Math.floor(usableRoofAreaSqFt / 90 * 10) / 10;
  
  // Consumption bounded: monthly kWh = monthlyBill / tariff
  const monthlyKwh = monthlyBillInr / Math.max(averageTariffInrPerKwh, 1);
  const consumptionBoundedCapacityKw = Math.round((monthlyKwh / 120) * 10) / 10; // ~120 kWh per kWp per month
  
  // Recommended capacity cannot exceed sanctioned load without DISCOM load enhancement
  const idealCapacity = Math.min(areaBoundedCapacityKw, consumptionBoundedCapacityKw);
  const recommendedCapacityKw = Math.min(idealCapacity, sanctionedLoadKw);
  
  const estimatedAnnualGenerationKwh = Math.round(
    recommendedCapacityKw * ENGINEERING_CLIMATIC_BOUNDS.peninsularYieldKwhPerKwpPerYear
  );
  
  const estimatedAnnualSavingsInr = Math.round(
    estimatedAnnualGenerationKwh * averageTariffInrPerKwh
  );
  
  // Benchmark turnkey rooftop cost in India ~ ₹45,000 - ₹55,000 / kWp
  const estimatedSystemCostInr = Math.round(recommendedCapacityKw * 50000);
  
  const simplePaybackYears =
    estimatedAnnualSavingsInr > 0
      ? Math.round((estimatedSystemCostInr / estimatedAnnualSavingsInr) * 10) / 10
      : 0;

  return {
    recommendedCapacityKw,
    estimatedAnnualGenerationKwh,
    estimatedAnnualSavingsInr,
    estimatedSystemCostInr,
    simplePaybackYears,
    isCapacityPermissible: recommendedCapacityKw <= sanctionedLoadKw,
    requiredRoofAreaSqFt: recommendedCapacityKw * 90,
  };
}

// ------------------------------------------------------------------------------
// 2. Inverter MPPT & String Sizing (Physics Derated)
// ------------------------------------------------------------------------------

export interface StringSizingInput {
  moduleVoc: number; // Open circuit voltage at STC (V)
  moduleVmp: number; // Max power voltage at STC (V)
  moduleIsc: number; // Short circuit current at STC (A)
  moduleImp: number; // Max power current at STC (A)
  moduleTempCoeffVoc: number; // %/C (negative, e.g. -0.28)
  moduleTempCoeffVmp: number; // %/C (negative, e.g. -0.35)
  inverterMinMpptVoltage: number; // V
  inverterMaxMpptVoltage: number; // V
  inverterMaxDcVoltage: number; // V (typically 1000V or 1500V)
  modulesPerString: number;
}

export interface StringSizingOutput {
  vOcCold: number; // Voc at -5 C (highest DC voltage)
  vMpHot: number; // Vmp at +55 C (lowest operating voltage)
  minModulesPerString: number;
  maxModulesPerString: number;
  isWithinMpptRange: boolean;
  isOvervoltageHazard: boolean;
  isUndervoltageDropout: boolean;
}

export function calculateStringSizing(input: StringSizingInput): StringSizingOutput {
  const {
    moduleVoc,
    moduleVmp,
    moduleTempCoeffVoc,
    moduleTempCoeffVmp,
    inverterMinMpptVoltage,
    inverterMaxMpptVoltage,
    inverterMaxDcVoltage,
    modulesPerString,
  } = input;

  // Temperature delta relative to STC 25 C
  const deltaCold = ENGINEERING_CLIMATIC_BOUNDS.minAmbientTemperatureCelsius - 25; // -5 - 25 = -30
  const deltaHot = ENGINEERING_CLIMATIC_BOUNDS.maxCellTemperatureCelsius - 25; // 55 - 25 = +30

  // Voltage temperature adjustments: V = V_stc * (1 + (coeff/100) * deltaT)
  const singleVocCold = moduleVoc * (1 + (moduleTempCoeffVoc / 100) * deltaCold);
  const singleVmpHot = moduleVmp * (1 + (moduleTempCoeffVmp / 100) * deltaHot);

  const vOcCold = Math.round(singleVocCold * modulesPerString * 10) / 10;
  const vMpHot = Math.round(singleVmpHot * modulesPerString * 10) / 10;

  const maxModulesPerString = Math.floor(
    Math.min(inverterMaxMpptVoltage, inverterMaxDcVoltage) / singleVocCold
  );
  const minModulesPerString = Math.ceil(inverterMinMpptVoltage / singleVmpHot);

  const isOvervoltageHazard = vOcCold > inverterMaxDcVoltage;
  const isUndervoltageDropout = vMpHot < inverterMinMpptVoltage;
  const isWithinMpptRange = !isOvervoltageHazard && !isUndervoltageDropout && vOcCold <= inverterMaxMpptVoltage;

  return {
    vOcCold,
    vMpHot,
    minModulesPerString,
    maxModulesPerString,
    isWithinMpptRange,
    isOvervoltageHazard,
    isUndervoltageDropout,
  };
}

// ------------------------------------------------------------------------------
// 3. Statutory 13.80% Composite Solar GST Commercial Calculator
// ------------------------------------------------------------------------------

export interface QuotationCommercialInput {
  baseContractValueInr: number;
  discountPercentage: number;
  effectiveDate?: Date;
}

export interface QuotationCommercialOutput {
  baseAmountInr: number;
  discountAmountInr: number;
  discountedBaseInr: number;
  equipmentPortionInr: number;
  equipmentGstInr: number;
  servicePortionInr: number;
  serviceGstInr: number;
  compositeGstRate: number; // 0.1380
  totalGstAmountInr: number;
  netPayableInr: number;
  requiredApprovalLevel: 'SELF_AUTHORIZED' | 'BRANCH_MANAGER_REQUIRED' | 'VENDOR_OWNER_REQUIRED';
}

export function calculateQuotationCommercials(
  input: QuotationCommercialInput
): QuotationCommercialOutput {
  const { baseContractValueInr, discountPercentage, effectiveDate } = input;
  const { blendedRate, config } = getEffectiveSolarGstRate(effectiveDate || new Date());

  const discountAmountInr = Math.round((baseContractValueInr * discountPercentage) / 100);
  const discountedBaseInr = baseContractValueInr - discountAmountInr;

  const equipmentPortionInr = Math.round(discountedBaseInr * config.equipmentRatio);
  const equipmentGstInr = Math.round(equipmentPortionInr * config.equipmentGstRate);

  const servicePortionInr = Math.round(discountedBaseInr * config.serviceRatio);
  const serviceGstInr = Math.round(servicePortionInr * config.serviceGstRate);

  const totalGstAmountInr = equipmentGstInr + serviceGstInr;
  const netPayableInr = discountedBaseInr + totalGstAmountInr;

  let requiredApprovalLevel: 'SELF_AUTHORIZED' | 'BRANCH_MANAGER_REQUIRED' | 'VENDOR_OWNER_REQUIRED' =
    'SELF_AUTHORIZED';

  if (discountPercentage > 10.0) {
    requiredApprovalLevel = 'VENDOR_OWNER_REQUIRED';
  } else if (discountPercentage > 5.0) {
    requiredApprovalLevel = 'BRANCH_MANAGER_REQUIRED';
  }

  return {
    baseAmountInr: baseContractValueInr,
    discountAmountInr,
    discountedBaseInr,
    equipmentPortionInr,
    equipmentGstInr,
    servicePortionInr,
    serviceGstInr,
    compositeGstRate: blendedRate,
    totalGstAmountInr,
    netPayableInr,
    requiredApprovalLevel,
  };
}

// ------------------------------------------------------------------------------
// 4. Critical Path Method (CPM) Forward & Backward Pass
// ------------------------------------------------------------------------------

export interface CpmTask {
  id: string;
  name: string;
  durationDays: number;
  predecessorIds: string[];
}

export interface CpmScheduleResult {
  taskId: string;
  earlyStart: number;
  earlyFinish: number;
  lateStart: number;
  lateFinish: number;
  totalFloat: number;
  freeFloat: number;
  isCritical: boolean;
}

export function calculateCpmSchedule(tasks: CpmTask[]): Map<string, CpmScheduleResult> {
  const results = new Map<string, CpmScheduleResult>();

  // Initialize
  for (const t of tasks) {
    results.set(t.id, {
      taskId: t.id,
      earlyStart: 0,
      earlyFinish: t.durationDays,
      lateStart: 0,
      lateFinish: 0,
      totalFloat: 0,
      freeFloat: 0,
      isCritical: false,
    });
  }

  // Forward Pass
  let maxProjectDuration = 0;
  for (const t of tasks) {
    const item = results.get(t.id)!;
    let maxPredEarlyFinish = 0;
    for (const predId of t.predecessorIds) {
      const pred = results.get(predId);
      if (pred && pred.earlyFinish > maxPredEarlyFinish) {
        maxPredEarlyFinish = pred.earlyFinish;
      }
    }
    item.earlyStart = maxPredEarlyFinish;
    item.earlyFinish = item.earlyStart + t.durationDays;
    if (item.earlyFinish > maxProjectDuration) {
      maxProjectDuration = item.earlyFinish;
    }
  }

  // Backward Pass
  for (let i = tasks.length - 1; i >= 0; i--) {
    const t = tasks[i];
    const item = results.get(t.id)!;
    
    // Find successors
    const successors = tasks.filter((other) => other.predecessorIds.includes(t.id));
    if (successors.length === 0) {
      item.lateFinish = maxProjectDuration;
    } else {
      let minSuccLateStart = Infinity;
      for (const succ of successors) {
        const succItem = results.get(succ.id)!;
        if (succItem.lateStart < minSuccLateStart) {
          minSuccLateStart = succItem.lateStart;
        }
      }
      item.lateFinish = minSuccLateStart;
    }

    item.lateStart = item.lateFinish - t.durationDays;
    item.totalFloat = item.lateStart - item.earlyStart;
    item.isCritical = item.totalFloat === 0;
  }

  return results;
}
