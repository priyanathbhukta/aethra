import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  getEffectiveSolarGstRate,
  STATE_DISCOM_REGISTRY,
  STATUTORY_CEIG_STANDARDS,
  ENGINEERING_CLIMATIC_BOUNDS,
} from '../index.js';

describe('Configuration & Statutory Rules Engine', () => {
  it('correctly calculates 13.80% composite solar GST based on dated 70:30 formula', () => {
    const { blendedRate, config } = getEffectiveSolarGstRate(new Date('2026-01-01'));
    // 70% @ 12% + 30% @ 18% = 0.084 + 0.054 = 0.138
    assert.strictEqual(Math.round(blendedRate * 10000) / 10000, 0.138);
    assert.strictEqual(config.equipmentRatio, 0.70);
    assert.strictEqual(config.serviceRatio, 0.30);
  });

  it('registry includes major Indian DISCOMs with statutory documentation requirements', () => {
    assert.ok(STATE_DISCOM_REGISTRY.BESCOM);
    assert.ok(STATE_DISCOM_REGISTRY.MSEDCL);
    assert.ok(STATE_DISCOM_REGISTRY.TSSPDCL);
    assert.ok(STATE_DISCOM_REGISTRY.TANGEDCO);

    assert.strictEqual(STATE_DISCOM_REGISTRY.BESCOM.state, 'Karnataka');
    assert.ok(STATE_DISCOM_REGISTRY.BESCOM.requiredDocuments.length >= 4);
  });

  it('statutory CEIG safety criteria enforces earth pit resistance < 5.0 ohms and trip cutoff < 2.0s', () => {
    assert.strictEqual(STATUTORY_CEIG_STANDARDS.maxEarthPitResistanceOhms, 5.0);
    assert.strictEqual(STATUTORY_CEIG_STANDARDS.maxAntiIslandingTripSeconds, 2.0);
    assert.strictEqual(STATUTORY_CEIG_STANDARDS.fourPoleManualIsolatorRequired, true);
  });

  it('engineering climatic bounds covers Indian extremes (-5C to +55C)', () => {
    assert.strictEqual(ENGINEERING_CLIMATIC_BOUNDS.minAmbientTemperatureCelsius, -5.0);
    assert.strictEqual(ENGINEERING_CLIMATIC_BOUNDS.maxCellTemperatureCelsius, 55.0);
    assert.strictEqual(ENGINEERING_CLIMATIC_BOUNDS.defaultDcAcOverloadingRatioMin, 1.10);
  });
});
