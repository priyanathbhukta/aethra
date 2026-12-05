import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  calculateSolarEstimates,
  calculateStringSizing,
  calculateQuotationCommercials,
  calculateCpmSchedule,
  CpmTask,
} from '../index.js';

describe('Shared Calculation Engine', () => {
  it('calculateSolarEstimates computes capacity, yield, and payback period', () => {
    const res = calculateSolarEstimates({
      sanctionedLoadKw: 10,
      monthlyBillInr: 8000,
      averageTariffInrPerKwh: 8.0,
      usableRoofAreaSqFt: 1000,
    });

    assert.ok(res.recommendedCapacityKw > 0);
    assert.ok(res.recommendedCapacityKw <= 10);
    assert.strictEqual(res.isCapacityPermissible, true);
    assert.ok(res.estimatedAnnualGenerationKwh > 5000);
    assert.ok(res.simplePaybackYears > 2 && res.simplePaybackYears < 6);
  });

  it('calculateStringSizing detects cold temperature overvoltage and MPPT limits', () => {
    const res = calculateStringSizing({
      moduleVoc: 49.5,
      moduleVmp: 41.2,
      moduleIsc: 13.8,
      moduleImp: 13.1,
      moduleTempCoeffVoc: -0.28,
      moduleTempCoeffVmp: -0.35,
      inverterMinMpptVoltage: 160,
      inverterMaxMpptVoltage: 900,
      inverterMaxDcVoltage: 1000,
      modulesPerString: 18,
    });

    assert.ok(res.vOcCold > 0);
    assert.strictEqual(res.isOvervoltageHazard, false); // 18 * ~53.6V = ~965V < 1000V
    assert.strictEqual(res.isWithinMpptRange, false); // 965V > 900V max MPPT window
  });

  it('calculateQuotationCommercials computes composite 13.80% GST and approval level', () => {
    const res = calculateQuotationCommercials({
      baseContractValueInr: 500000,
      discountPercentage: 12.0, // > 10%
    });

    assert.strictEqual(res.discountedBaseInr, 440000);
    // 70% of 440000 = 308000 @ 12% = 36960
    // 30% of 440000 = 132000 @ 18% = 23760
    // Total GST = 60720 (which is exactly 13.80% of 440000)
    assert.strictEqual(res.totalGstAmountInr, 60720);
    assert.strictEqual(res.netPayableInr, 500720);
    assert.strictEqual(res.requiredApprovalLevel, 'VENDOR_OWNER_REQUIRED');
  });

  it('calculateCpmSchedule computes forward/backward pass and critical path', () => {
    const tasks: CpmTask[] = [
      { id: 'T1', name: 'Site Survey', durationDays: 3, predecessorIds: [] },
      { id: 'T2', name: 'Engineering Sizing', durationDays: 4, predecessorIds: ['T1'] },
      { id: 'T3', name: 'Procurement', durationDays: 10, predecessorIds: ['T2'] },
      { id: 'T4', name: 'Module Mounting', durationDays: 5, predecessorIds: ['T3'] },
      { id: 'T5', name: 'Safety Earthing', durationDays: 2, predecessorIds: ['T3'] }, // Parallel with T4
      { id: 'T6', name: 'Commissioning & Handover', durationDays: 2, predecessorIds: ['T4', 'T5'] },
    ];

    const schedule = calculateCpmSchedule(tasks);

    assert.strictEqual(schedule.get('T1')!.isCritical, true);
    assert.strictEqual(schedule.get('T3')!.isCritical, true);
    assert.strictEqual(schedule.get('T4')!.isCritical, true);
    assert.strictEqual(schedule.get('T5')!.isCritical, false); // Has float
    assert.ok(schedule.get('T5')!.totalFloat > 0);
  });
});
