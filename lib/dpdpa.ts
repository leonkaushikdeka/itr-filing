import { encrypt, decrypt } from './crypto';

export interface ConsentRecord {
  purpose: string;
  consentGiven: boolean;
  timestamp: string;
  version: string;
}

export interface DataSubjectRights {
  rightToAccess: boolean;
  rightToRectification: boolean;
  rightToErasure: boolean;
  rightToDataPortability: boolean;
}

export const DPDPA_CONSENTS = {
  dataCollection: {
    id: "data_collection",
    title: "Data Collection",
    description: "I consent to collection of my personal and financial data for tax filing purposes",
    required: true,
  },
  dataProcessing: {
    id: "data_processing",
    title: "Data Processing",
    description: "I consent to processing of my data for tax calculation and ITR preparation",
    required: true,
  },
  dataStorage: {
    id: "data_storage",
    title: "Data Storage",
    description: "I consent to storage of my data in compliance with income tax retention requirements (8 years)",
    required: true,
  },
  communications: {
    id: "communications",
    title: "Communications",
    description: "I consent to receiving communications regarding my tax filing status",
    required: false,
  },
  analytics: {
    id: "analytics",
    title: "Analytics",
    description: "I consent to anonymized analytics to improve the service",
    required: false,
  },
};

export async function getStoredConsents(): Promise<Record<string, ConsentRecord>> {
  if (typeof window === "undefined") return {};
  const stored = localStorage.getItem("dpdpa_consents");
  if (!stored) return {};
  try {
    const decrypted = await decrypt(stored);
    return JSON.parse(decrypted);
  } catch {
    return JSON.parse(stored);
  }
}

export async function setConsent(purposeId: string, granted: boolean): Promise<void> {
  const consents = await getStoredConsents();
  consents[purposeId] = {
    purpose: purposeId,
    consentGiven: granted,
    timestamp: new Date().toISOString(),
    version: "1.0",
  };
  localStorage.setItem("dpdpa_consents", await encrypt(JSON.stringify(consents)));
  logAuditEvent("consent_updated", purposeId, granted ? "granted" : "revoked");
}

export async function hasAllRequiredConsents(): Promise<boolean> {
  const consents = await getStoredConsents();
  for (const key of Object.keys(DPDPA_CONSENTS)) {
    const consent = DPDPA_CONSENTS[key as keyof typeof DPDPA_CONSENTS];
    if (consent.required && !consents[consent.id]?.consentGiven) {
      return false;
    }
  }
  return true;
}

export async function exportUserData(): Promise<object> {
  const stored = localStorage.getItem("itrList");
  let itrList = [];
  if (stored) {
    try {
      itrList = JSON.parse(await decrypt(stored));
    } catch {
      itrList = JSON.parse(stored);
    }
  }
  const consents = await getStoredConsents();
  const auditLog = await getAuditLog();

  const exportData = {
    exportDate: new Date().toISOString(),
    dataSubjectRights: {
      rightToAccess: true,
      rightToRectification: true,
      rightToErasure: true,
      rightToDataPortability: true,
    },
    personalData: {
      itrRecords: itrList,
      consents: Object.values(consents).filter((c) => c.consentGiven),
    },
    auditTrail: auditLog,
  };

  logAuditEvent("data_exported", "user", "full data export requested");
  return exportData;
}

export async function deleteAllUserData(): Promise<void> {
  const stored = localStorage.getItem("itrList");
  if (stored) {
    try {
      const decrypted = await decrypt(stored);
      const list = JSON.parse(decrypted);
      if (list.length > 0) {
        logAuditEvent("data_deleted", "user", `deleted ${list.length} ITR records`);
      }
    } catch {
      logAuditEvent("data_deleted", "user", "deleted ITR records");
    }
  }

  localStorage.removeItem("itrList");
  localStorage.removeItem("dpdpa_consents");
  localStorage.removeItem("audit_log");
}

interface AuditEvent {
  timestamp: string;
  action: string;
  entity: string;
  details: string;
}

function logAuditEvent(action: string, entity: string, details: string): void {
  if (typeof window === "undefined") return;
  getAuditLog().then((log) => {
    log.push({
      timestamp: new Date().toISOString(),
      action,
      entity,
      details,
    });
    encrypt(JSON.stringify(log.slice(-100))).then((encrypted) => {
      localStorage.setItem("audit_log", encrypted);
    });
  });
}

export async function getAuditLog(): Promise<AuditEvent[]> {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem("audit_log");
  if (!stored) return [];
  try {
    return JSON.parse(await decrypt(stored));
  } catch {
    return JSON.parse(stored);
  }
}

export function getDataRetentionInfo(): object {
  return {
    policy: "Income Tax Act requires retention for 8 years from end of relevant assessment year",
    retentionPeriod: "8 years",
    legalBasis: "Section 139 of Income Tax Act, 1961",
    dpdpaCompliance: "Data Protection Act, 2023",
  };
}
