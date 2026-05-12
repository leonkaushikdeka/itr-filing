"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatCurrency } from "@/lib/tax-calculator";
import { DPDPA_CONSENTS, hasAllRequiredConsents, getAuditLog } from "@/lib/dpdpa";
import { encrypt, decrypt } from "@/lib/crypto";

interface ITRRecord {
  id: string;
  name: string;
  assessmentYear: string;
  taxableIncome: number;
  totalTax: number;
  status: string;
  createdAt: string;
}

export default function Home() {
  const [itrList, setItrList] = useState<ITRRecord[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [consents, setConsents] = useState<Record<string, boolean>>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    (async () => {
      const saved = localStorage.getItem("itrList");
      if (saved) {
        try {
          const decrypted = await decrypt(saved);
          setItrList(JSON.parse(decrypted));
        } catch {
          setItrList(JSON.parse(saved));
        }
      }

      const requiredConsents = await hasAllRequiredConsents();
      if (!requiredConsents) {
        setShowConsentModal(true);
      }

      const stored = localStorage.getItem("temp_consents");
      if (stored) {
        try {
          const decrypted = await decrypt(stored);
          setConsents(JSON.parse(decrypted));
        } catch {
          setConsents(JSON.parse(stored));
        }
      }

      const success = sessionStorage.getItem("itrSuccess");
      if (success) {
        setShowSuccess(true);
        sessionStorage.removeItem("itrSuccess");
        setTimeout(() => setShowSuccess(false), 5000);
      }
    })();
  }, []);

  const handleConsentChange = async (key: string, value: boolean) => {
    const newConsents = { ...consents, [key]: value };
    setConsents(newConsents);
    localStorage.setItem("temp_consents", await encrypt(JSON.stringify(newConsents)));
  };

  const saveConsents = () => {
    for (const key of Object.keys(DPDPA_CONSENTS)) {
      const consent = DPDPA_CONSENTS[key as keyof typeof DPDPA_CONSENTS];
      const granted = consents[consent.id] ?? false;
      localStorage.setItem(`consent_${consent.id}`, granted ? "true" : "false");
    }
    setShowConsentModal(false);
  };

  const exportData = async () => {
    const stored = localStorage.getItem("itrList");
    let itrRecords = [];
    if (stored) {
      try {
        itrRecords = JSON.parse(await decrypt(stored));
      } catch {
        itrRecords = JSON.parse(stored);
      }
    }
    const data = {
      itrRecords,
      exportDate: new Date().toISOString(),
      dataRights: {
        rightToAccess: true,
        rightToRectification: true,
        rightToErasure: true,
        rightToDataPortability: true,
      },
      auditLog: await getAuditLog(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `itr-data-export-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
  };

  const deleteAllData = () => {
    if (confirm("Are you sure you want to delete all your data? This cannot be undone.")) {
      localStorage.removeItem("itrList");
      setItrList([]);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>ITR Filing Portal</h1>
        <p>DPDPA 2023 Compliant | Simple Tax Returns for Indian Taxpayers</p>
      </div>

      {showSuccess && (
        <div className="success-message">
          ITR filed successfully! Your reference number: {itrList[0]?.id}
        </div>
      )}

      <div className="privacy-notice">
        <h4>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          Data Protection Notice
        </h4>
        <p>
          Your data is protected under the Data Protection Act, 2023 (India&apos;s GDPR equivalent).
          You have rights to access, rectify, export, and delete your data at any time.
        </p>
        <div className="data-rights">
          <div className="data-right-btn" onClick={exportData}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            <span>Export Data</span>
          </div>
          <div className="data-right-btn" onClick={deleteAllData}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
            <span>Delete All</span>
          </div>
          <div className="data-right-btn" onClick={() => setShowPrivacyModal(true)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
            <span>Privacy Policy</span>
          </div>
          <div className="data-right-btn" onClick={() => setShowConsentModal(true)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            <span>Manage Consents</span>
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h2 className="card-title">Your ITRs</h2>
          <Link href="/itr/new" className="btn btn-primary">
            + File New ITR
          </Link>
        </div>

        {itrList.length === 0 ? (
          <div className="empty-state">
            <h3>No ITRs filed yet</h3>
            <p>Start by filing your first income tax return</p>
            <Link href="/itr/new" className="btn btn-primary" style={{ marginTop: "16px" }}>
              File ITR
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #e2e8f0" }}>
                  <th style={{ textAlign: "left", padding: "12px", color: "#64748b", fontWeight: "500" }}>Ref No.</th>
                  <th style={{ textAlign: "left", padding: "12px", color: "#64748b", fontWeight: "500" }}>Name</th>
                  <th style={{ textAlign: "center", padding: "12px", color: "#64748b", fontWeight: "500" }}>AY</th>
                  <th style={{ textAlign: "right", padding: "12px", color: "#64748b", fontWeight: "500" }}>Taxable Income</th>
                  <th style={{ textAlign: "right", padding: "12px", color: "#64748b", fontWeight: "500" }}>Tax</th>
                  <th style={{ textAlign: "center", padding: "12px", color: "#64748b", fontWeight: "500" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {itrList.map((itr) => (
                  <tr key={itr.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                    <td style={{ padding: "12px", fontFamily: "monospace", fontSize: "0.875rem" }}>{itr.id}</td>
                    <td style={{ padding: "12px" }}>{itr.name}</td>
                    <td style={{ textAlign: "center", padding: "12px" }}>{itr.assessmentYear}</td>
                    <td style={{ textAlign: "right", padding: "12px", fontFamily: "monospace" }}>
                      {formatCurrency(itr.taxableIncome)}
                    </td>
                    <td style={{ textAlign: "right", padding: "12px", fontFamily: "monospace" }}>
                      <span className={itr.totalTax > 0 ? "tax-negative" : "tax-positive"}>
                        {formatCurrency(Math.abs(itr.totalTax))}
                      </span>
                    </td>
                    <td style={{ textAlign: "center", padding: "12px" }}>
                      <span className={`badge ${itr.status === "Filed" ? "badge-success" : "badge-warning"}`}>
                        {itr.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="card-title">Quick Tax Info (FY 2024-25)</h2>
        <div className="summary-grid-3">
          <div style={{ padding: "16px", background: "#f8fafc", borderRadius: "8px" }}>
            <div style={{ fontSize: "0.875rem", color: "#64748b" }}>Basic Exemption (Old)</div>
            <div style={{ fontSize: "1.25rem", fontWeight: "600", color: "#0f172a" }}>₹2,50,000</div>
            <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "4px" }}>₹3L (Senior), ₹5L (Super Senior)</div>
          </div>
          <div style={{ padding: "16px", background: "#f8fafc", borderRadius: "8px" }}>
            <div style={{ fontSize: "0.875rem", color: "#64748b" }}>Basic Exemption (New)</div>
            <div style={{ fontSize: "1.25rem", fontWeight: "600", color: "#0f172a" }}>₹3,00,000</div>
            <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "4px" }}>All age groups same</div>
          </div>
          <div style={{ padding: "16px", background: "#f8fafc", borderRadius: "8px" }}>
            <div style={{ fontSize: "0.875rem", color: "#64748b" }}>Standard Deduction</div>
            <div style={{ fontSize: "1.25rem", fontWeight: "600", color: "#0f172a" }}>₹50,000</div>
            <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "4px" }}>Salary income only</div>
          </div>
          <div style={{ padding: "16px", background: "#f8fafc", borderRadius: "8px" }}>
            <div style={{ fontSize: "0.875rem", color: "#64748b" }}>Section 80C Limit</div>
            <div style={{ fontSize: "1.25rem", fontWeight: "600", color: "#0f172a" }}>₹1,50,000</div>
            <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "4px" }}>PPF, LIC, ELSS, etc.</div>
          </div>
          <div style={{ padding: "16px", background: "#f8fafc", borderRadius: "8px" }}>
            <div style={{ fontSize: "0.875rem", color: "#64748b" }}>Section 80D (Health)</div>
            <div style={{ fontSize: "1.25rem", fontWeight: "600", color: "#0f172a" }}>₹25,000</div>
            <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "4px" }}>₹50K (Senior Citizen)</div>
          </div>
          <div style={{ padding: "16px", background: "#f8fafc", borderRadius: "8px" }}>
            <div style={{ fontSize: "0.875rem", color: "#64748b" }}>NPS 80CCD(1B)</div>
            <div style={{ fontSize: "1.25rem", fontWeight: "600", color: "#0f172a" }}>₹50,000</div>
            <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "4px" }}>Additional deduction</div>
          </div>
        </div>
      </div>

      {showConsentModal && (
        <div className="modal-overlay" onClick={() => setShowConsentModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Data Protection Consent</h3>
            <p style={{ marginBottom: "16px", color: "#64748b" }}>
              Under DPDPA 2023, we need your explicit consent to collect and process your data.
            </p>
            {Object.values(DPDPA_CONSENTS).map((consent) => (
              <div key={consent.id} className={`consent-item ${consent.required ? "required" : ""}`}>
                <div className="consent-title">
                  {consent.title}
                  {consent.required && <span className="badge badge-warning">Required</span>}
                </div>
                <div className="consent-desc">{consent.description}</div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div
                    className={`toggle-switch ${consents[consent.id] ? "active" : ""}`}
                    onClick={() => handleConsentChange(consent.id, !consents[consent.id])}
                  />
                  <span style={{ fontSize: "0.875rem", color: consents[consent.id] ? "#16a34a" : "#64748b" }}>
                    {consents[consent.id] ? "Consent Given" : "Consent Not Given"}
                  </span>
                </div>
              </div>
            ))}
            <div className="modal-actions">
              <button className="btn btn-primary btn-block" onClick={saveConsents}>
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}

      {showPrivacyModal && (
        <div className="modal-overlay" onClick={() => setShowPrivacyModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "600px" }}>
            <h3>Privacy Policy & Data Protection</h3>
            <div style={{ fontSize: "0.875rem", color: "#475569", lineHeight: "1.8" }}>
              <h4 style={{ marginTop: "16px", marginBottom: "8px" }}>Data Protection Act, 2023 Compliance</h4>
              <p>This portal complies with India&apos;s DPDPA 2023, which is India&apos;s equivalent of GDPR.</p>

              <h4 style={{ marginTop: "16px", marginBottom: "8px" }}>Your Rights</h4>
              <ul style={{ paddingLeft: "20px", marginBottom: "16px" }}>
                <li><strong>Right to Access:</strong> You can export all your data at any time</li>
                <li><strong>Right to Rectification:</strong> You can correct any inaccurate data</li>
                <li><strong>Right to Erasure:</strong> You can delete all your data permanently</li>
                <li><strong>Right to Data Portability:</strong> Your data can be exported in JSON format</li>
              </ul>

              <h4 style={{ marginTop: "16px", marginBottom: "8px" }}>Data Retention</h4>
              <p>As per Section 139 of Income Tax Act, we retain your data for 8 years from the end of the relevant assessment year.</p>

              <h4 style={{ marginTop: "16px", marginBottom: "8px" }}>Data Storage</h4>
              <p>All data is stored locally in your browser (localStorage). No data is sent to any external servers.</p>

              <h4 style={{ marginTop: "16px", marginBottom: "8px" }}>Consent Management</h4>
              <p>You can withdraw consent at any time. Withdrawal of consent may limit the functionality of the portal.</p>
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline btn-block" onClick={() => setShowPrivacyModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
