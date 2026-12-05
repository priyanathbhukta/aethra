// ==============================================================================
// AETHRA — Statutory, Regulatory & Technical System Configurations
// Configurable tax regimes, state DISCOM grid codes, and CEIG safety standards
// ==============================================================================
/**
 * Statutory Composite Solar GST Configurations (India)
 * NEVER hardcoded into business logic; resolved via effective date.
 */
export const STATUTORY_SOLAR_GST_RULES = [
    {
        effectiveFrom: '2021-10-01',
        equipmentRatio: 0.70,
        equipmentGstRate: 0.12,
        serviceRatio: 0.30,
        serviceGstRate: 0.18,
        legalCitation: 'Notification No. 08/2021-Integrated Tax (Rate) dated 30-Sep-2021 (Effective 13.80% Composite GST)',
    },
];
/**
 * Computes composite GST rate dynamically based on configured date and ratios.
 * Rate = (0.70 * 0.12) + (0.30 * 0.18) = 0.084 + 0.054 = 0.138 (13.80%)
 */
export function getEffectiveSolarGstRate(date = new Date()) {
    const isoDate = date.toISOString().slice(0, 10);
    const matched = STATUTORY_SOLAR_GST_RULES.find((rule) => {
        const afterStart = rule.effectiveFrom <= isoDate;
        const beforeEnd = !rule.effectiveTo || rule.effectiveTo >= isoDate;
        return afterStart && beforeEnd;
    });
    const config = matched || STATUTORY_SOLAR_GST_RULES[0];
    const blendedRate = config.equipmentRatio * config.equipmentGstRate +
        config.serviceRatio * config.serviceGstRate;
    return { blendedRate, config };
}
/**
 * Pre-configured Indian State Electricity Distribution Companies (DISCOMs)
 */
export const STATE_DISCOM_REGISTRY = {
    BESCOM: {
        state: 'Karnataka',
        discomCode: 'BESCOM',
        discomName: 'Bangalore Electricity Supply Company Limited',
        portalUrl: 'https://srtpv.karnataka.gov.in',
        netMeteringCapKw: 500,
        grossMeteringAllowed: true,
        ceigRequiredCapacityKw: 10,
        requiredDocuments: [
            'Latest Electricity Bill',
            'Property Tax Paid Receipt',
            'Aadhaar / Voter ID',
            'Proposed Single Line Diagram (SLD)',
            'Vendor Empanelment Certificate',
        ],
    },
    MSEDCL: {
        state: 'Maharashtra',
        discomCode: 'MSEDCL',
        discomName: 'Maharashtra State Electricity Distribution Co. Ltd.',
        portalUrl: 'https://www.mahadiscom.in/solar-rooftop',
        netMeteringCapKw: 1000,
        grossMeteringAllowed: false,
        ceigRequiredCapacityKw: 50,
        requiredDocuments: [
            'Consumer Bill Copy',
            'No Objection Certificate (NOC)',
            'Solar Panel & Inverter BIS Certificates',
            'Contractor Electrical License',
        ],
    },
    TSSPDCL: {
        state: 'Telangana',
        discomCode: 'TSSPDCL',
        discomName: 'Southern Power Distribution Company of Telangana',
        portalUrl: 'https://tssouthernpower.com/solar',
        netMeteringCapKw: 1000,
        grossMeteringAllowed: true,
        ceigRequiredCapacityKw: 10,
        requiredDocuments: [
            'Sanctioned Load Bill',
            'Site Layout & Geo-Coordinates',
            'Test Reports of Protective Relays',
        ],
    },
    TANGEDCO: {
        state: 'Tamil Nadu',
        discomCode: 'TANGEDCO',
        discomName: 'Tamil Nadu Generation and Distribution Corporation',
        portalUrl: 'https://tangedco.gov.in/solar',
        netMeteringCapKw: 500,
        grossMeteringAllowed: false,
        ceigRequiredCapacityKw: 10,
        requiredDocuments: [
            'Service Connection Bill',
            'Roof Ownership Proof',
            'CEIG Safety Clearance',
        ],
    },
};
/**
 * Statutory Electrical Inspectorate (CEIG) Safety Criteria
 */
export const STATUTORY_CEIG_STANDARDS = {
    maxEarthPitResistanceOhms: 5.0,
    maxAntiIslandingTripSeconds: 2.0,
    lightningArrestorContinuityRequired: true,
    fourPoleManualIsolatorRequired: true,
    bilingualDangerNoticeRequired: true,
};
/**
 * Climatic Bounds for Sizing & MPPT Safety Matching
 */
export const ENGINEERING_CLIMATIC_BOUNDS = {
    minAmbientTemperatureCelsius: -5.0,
    maxCellTemperatureCelsius: 55.0,
    defaultDcAcOverloadingRatioMin: 1.10,
    defaultDcAcOverloadingRatioMax: 1.35,
    peninsularYieldKwhPerKwpPerYear: 1450.0,
};
//# sourceMappingURL=index.js.map