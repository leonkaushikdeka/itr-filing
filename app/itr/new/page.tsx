"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  calculateTaxReturn,
  formatCurrency,
  getAgeGroupFromDOB,
  TaxPayerInfo,
  SalaryIncome,
  HouseProperty,
  CapitalGains,
  OtherIncome,
  Deductions80C,
  Deductions80CCD,
  Deductions80D,
  OtherDeductions,
} from "@/lib/tax-calculator";
import { encrypt, decrypt } from "@/lib/crypto";

const assessmentYears = [
  { value: "2024-25", label: "FY 2024-25 (AY 2025-26)" },
  { value: "2023-24", label: "FY 2023-24 (AY 2024-25)" },
];

const steps = [
  { id: 1, name: "Personal", icon: "👤" },
  { id: 2, name: "Salary", icon: "💼" },
  { id: 3, name: "House Property", icon: "🏠" },
  { id: 4, name: "Capital Gains", icon: "📈" },
  { id: 5, name: "Other Income", icon: "💰" },
  { id: 6, name: "Deductions", icon: "📉" },
  { id: 7, name: "Review", icon: "✅" },
];

export default function NewITR() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [regime, setRegime] = useState<"old" | "new">("old");

  const [panError, setPanError] = useState("");
  const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

  const [payer, setPayer] = useState<TaxPayerInfo>({
    name: "",
    pan: "",
    email: "",
    mobile: "",
    dob: "",
    residentialStatus: "resident",
    ageGroup: "below60",
    gender: "male",
    category: "general",
    filingType: "original",
    assessmentYear: "2024-25",
    hasBusinessIncome: false,
  });

  const [salary, setSalary] = useState<SalaryIncome>({
    basicSalary: 0,
    dearnessAllowance: 0,
    houseRentAllowance: 0,
    conveyanceAllowance: 0,
    medicalAllowance: 0,
    professionalTax: 0,
    providentFund: 0,
    gratuity: 0,
    leaveEncashment: 0,
    otherAllowances: 0,
    exemptions: { hra: 0, lta: 0, conveyance: 0, medical: 0 },
  });

  const [house, setHouse] = useState<HouseProperty>({
    annualValue: 0,
    municipalTaxes: 0,
    interestOnHousingLoan: 0,
    ownershipType: "self-occupied",
    constructionType: "completed",
    isJointOwner: false,
    shareOfOwnership: 100,
  });

  const [gains, setGains] = useState<CapitalGains>({
    shortTermStocks: 0,
    longTermStocks: 0,
    shortTermProperty: 0,
    longTermProperty: 0,
    otherSTCG: 0,
    otherLTCG: 0,
    exemptions: { section54: 0, section54EC: 0, section54F: 0 },
  });

  const [other, setOther] = useState<OtherIncome>({
    interestFromSavings: 0,
    interestFromFD: 0,
    interestFromBonds: 0,
    rentalIncome: 0,
    familyPension: 0,
    agriculturalIncome: 0,
    winnings: 0,
    anyOtherIncome: 0,
  });

  const [deductions80C, setDeductions80C] = useState<Deductions80C>({
    lifeInsurancePremium: 0,
    ppf: 0,
    epf: 0,
    nsc: 0,
    ulip: 0,
    publicProvidentFund: 0,
    notifiedPensionScheme: 0,
    tuitionFees: 0,
    principalRepayment: 0,
    elss: 0,
    taxSavingFD: 0,
    other: 0,
  });

  const [deductions80CCD, setDeductions80CCD] = useState<Deductions80CCD>({
    npsEmployee: 0,
    npsEmployer: 0,
    atalPensionYojana: 0,
  });

  const [deductions80D, setDeductions80D] = useState<Deductions80D>({
    selfHealthInsurance: 0,
    parentHealthInsurance: 0,
    preventiveHealthCheckup: 0,
    selfSeniorCitizen: 0,
    parentSeniorCitizen: 0,
  });

  const [otherDeductions, setOtherDeductions] = useState<OtherDeductions>({
    section80E: 0,
    section80EEA: 0,
    section80EEB: 0,
    section80G: 0,
    section80GG: 0,
    section80TTA: 0,
    section80TTB: 0,
    section80U: 0,
    section80DD: 0,
    section80DDB: 0,
  });

  const result = calculateTaxReturn(
    payer,
    salary,
    house,
    gains,
    other,
    deductions80C,
    deductions80CCD,
    deductions80D,
    otherDeductions,
    regime
  );

  const handleDOBChange = (dob: string) => {
    setPayer({ ...payer, dob, ageGroup: getAgeGroupFromDOB(dob) });
  };

  const handlePANChange = (pan: string) => {
    const upper = pan.toUpperCase();
    setPayer({ ...payer, pan: upper });
    if (upper.length === 10 && !PAN_REGEX.test(upper)) {
      setPanError("Invalid PAN format. Expected format: ABCDE1234F");
    } else {
      setPanError("");
    }
  };

  const handleSubmit = async () => {
    const newITR = {
      id: `ITR${Date.now()}`,
      name: payer.name,
      assessmentYear: payer.assessmentYear,
      taxableIncome: result.taxableIncome,
      totalTax: result.totalTax,
      status: "Filed",
      createdAt: new Date().toISOString(),
    };

    const stored = localStorage.getItem("itrList");
    let existing = [];
    if (stored) {
      try {
        existing = JSON.parse(await decrypt(stored));
      } catch {
        existing = JSON.parse(stored);
      }
    }
    localStorage.setItem("itrList", await encrypt(JSON.stringify([newITR, ...existing])));

    sessionStorage.setItem("itrSuccess", "true");
    router.push("/");
  };

  return (
    <div className="container">
      <div className="header">
        <Link href="/" style={{ color: "white", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
          ← Back to Dashboard
        </Link>
        <h1>File Income Tax Return</h1>
        <p>Assessment Year: {payer.assessmentYear}</p>
      </div>

      <div className="tabs">
        {steps.map((s) => (
          <button
            key={s.id}
            className={`tab ${step === s.id ? "active" : ""}`}
            onClick={() => setStep(s.id)}
          >
            {s.icon} {s.name}
          </button>
        ))}
      </div>

      {step === 1 && (
        <div className="card">
          <h2 className="card-title">Personal Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name (as per PAN)</label>
              <input
                type="text"
                value={payer.name}
                onChange={(e) => setPayer({ ...payer, name: e.target.value })}
                placeholder="Enter your name"
              />
            </div>
            <div className="form-group">
              <label>PAN Number</label>
              <input
                type="text"
                value={payer.pan}
                onChange={(e) => handlePANChange(e.target.value)}
                placeholder="ABCDE1234A"
                maxLength={10}
                className={panError ? "input-error" : ""}
              />
              {panError && <span className="field-error">{panError}</span>}
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                value={payer.dob}
                onChange={(e) => handleDOBChange(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select
                value={payer.gender}
                onChange={(e) => setPayer({ ...payer, gender: e.target.value as "male" | "female" | "other" })}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={payer.email}
                onChange={(e) => setPayer({ ...payer, email: e.target.value })}
                placeholder="email@example.com"
              />
            </div>
            <div className="form-group">
              <label>Mobile Number</label>
              <input
                type="tel"
                value={payer.mobile}
                onChange={(e) => setPayer({ ...payer, mobile: e.target.value })}
                placeholder="9876543210"
                maxLength={10}
              />
            </div>
            <div className="form-group">
              <label>Assessment Year</label>
              <select
                value={payer.assessmentYear}
                onChange={(e) => setPayer({ ...payer, assessmentYear: e.target.value })}
              >
                {assessmentYears.map((ay) => (
                  <option key={ay.value} value={ay.value}>{ay.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                value={payer.category}
                onChange={(e) => setPayer({ ...payer, category: e.target.value as "general" | "sc" | "st" | "obc" | "pwd" })}
              >
                <option value="general">General</option>
                <option value="sc">SC</option>
                <option value="st">ST</option>
                <option value="obc">OBC</option>
                <option value="pwd">PWD</option>
              </select>
            </div>
          </div>
          <div style={{ marginTop: "24px", display: "flex", justifyContent: "flex-end" }}>
            <button className="btn btn-primary" onClick={() => setStep(2)}>
              Next: Salary Income →
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="card">
          <h2 className="card-title">Salary Income</h2>
          <div className="info-box">
            Standard deduction of 50,000 is automatically applied for FY 2024-25
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label>Basic Salary (INR)</label>
              <input
                type="number"
                value={salary.basicSalary || ""}
                onChange={(e) => setSalary({ ...salary, basicSalary: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Dearness Allowance (INR)</label>
              <input
                type="number"
                value={salary.dearnessAllowance || ""}
                onChange={(e) => setSalary({ ...salary, dearnessAllowance: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>House Rent Allowance (HRA) (INR)</label>
              <input
                type="number"
                value={salary.houseRentAllowance || ""}
                onChange={(e) => setSalary({ ...salary, houseRentAllowance: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Professional Tax (INR)</label>
              <input
                type="number"
                value={salary.professionalTax || ""}
                onChange={(e) => setSalary({ ...salary, professionalTax: parseFloat(e.target.value) || 0 })}
                placeholder="0"
                max={2500}
              />
            </div>
            <div className="form-group">
              <label>Provident Fund (INR)</label>
              <input
                type="number"
                value={salary.providentFund || ""}
                onChange={(e) => setSalary({ ...salary, providentFund: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Other Allowances (INR)</label>
              <input
                type="number"
                value={salary.otherAllowances || ""}
                onChange={(e) => setSalary({ ...salary, otherAllowances: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
          </div>
          <div className="section-divider" />
          <div className="summary-item">
            <span className="summary-label">Gross Salary</span>
            <span className="summary-value">{formatCurrency(result.grossSalary)}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Taxable Salary Income</span>
            <span className="summary-value">{formatCurrency(result.taxableSalary)}</span>
          </div>
          <div style={{ marginTop: "24px", display: "flex", justifyContent: "space-between" }}>
            <button className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
            <button className="btn btn-primary" onClick={() => setStep(3)}>Next: House Property →</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="card">
          <h2 className="card-title">Income from House Property</h2>
          <div className="info-box">
            Self-occupied: Interest deduction up to 2,00,000. Let-out: 30% standard deduction.
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label>Property Type</label>
              <select
                value={house.ownershipType}
                onChange={(e) => setHouse({ ...house, ownershipType: e.target.value as "self-occupied" | "let-out" | "deemed-let-out" })}
              >
                <option value="self-occupied">Self-Occupied</option>
                <option value="let-out">Let-Out / Rented</option>
                <option value="deemed-let-out">Deemed Let-Out</option>
              </select>
            </div>
            <div className="form-group">
              <label>Annual Value (INR)</label>
              <input
                type="number"
                value={house.annualValue || ""}
                onChange={(e) => setHouse({ ...house, annualValue: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Interest on Housing Loan (INR)</label>
              <input
                type="number"
                value={house.interestOnHousingLoan || ""}
                onChange={(e) => setHouse({ ...house, interestOnHousingLoan: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
          </div>
          <div className="summary-item highlight">
            <span className="summary-label">Income from House Property</span>
            <span className="summary-value">{formatCurrency(result.housePropertyIncome)}</span>
          </div>
          <div style={{ marginTop: "24px", display: "flex", justifyContent: "space-between" }}>
            <button className="btn btn-outline" onClick={() => setStep(2)}>← Back</button>
            <button className="btn btn-primary" onClick={() => setStep(4)}>Next: Capital Gains →</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="card">
          <h2 className="card-title">Capital Gains</h2>
          <div className="info-box">
            LTCG stocks greater than 1L taxed at 12.5%. LTCG property taxed at 20% with indexation. STCG at 30%.
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label>LTCG - Stocks @ 12.5% (INR)</label>
              <input
                type="number"
                value={gains.longTermStocks || ""}
                onChange={(e) => setGains({ ...gains, longTermStocks: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>LTCG - Property @ 20% (INR)</label>
              <input
                type="number"
                value={gains.longTermProperty || ""}
                onChange={(e) => setGains({ ...gains, longTermProperty: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>STCG - Stocks @ 30% (INR)</label>
              <input
                type="number"
                value={gains.shortTermStocks || ""}
                onChange={(e) => setGains({ ...gains, shortTermStocks: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Section 54EC Exemption (INR)</label>
              <input
                type="number"
                value={gains.exemptions.section54EC || ""}
                onChange={(e) => setGains({
                  ...gains,
                  exemptions: { ...gains.exemptions, section54EC: parseFloat(e.target.value) || 0 }
                })}
                placeholder="0"
                max={500000}
              />
            </div>
          </div>
          <div className="summary-item highlight">
            <span className="summary-label">Total Capital Gains</span>
            <span className="summary-value">{formatCurrency(result.capitalGains.total)}</span>
          </div>
          <div style={{ marginTop: "24px", display: "flex", justifyContent: "space-between" }}>
            <button className="btn btn-outline" onClick={() => setStep(3)}>← Back</button>
            <button className="btn btn-primary" onClick={() => setStep(5)}>Next: Other Income →</button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="card">
          <h2 className="card-title">Income from Other Sources</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Interest from Savings Account (INR)</label>
              <input
                type="number"
                value={other.interestFromSavings || ""}
                onChange={(e) => setOther({ ...other, interestFromSavings: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Interest from Fixed Deposits (INR)</label>
              <input
                type="number"
                value={other.interestFromFD || ""}
                onChange={(e) => setOther({ ...other, interestFromFD: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Family Pension (INR)</label>
              <input
                type="number"
                value={other.familyPension || ""}
                onChange={(e) => setOther({ ...other, familyPension: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Other Income (INR)</label>
              <input
                type="number"
                value={other.anyOtherIncome || ""}
                onChange={(e) => setOther({ ...other, anyOtherIncome: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
            </div>
          </div>
          <div className="summary-item highlight">
            <span className="summary-label">Other Income</span>
            <span className="summary-value">{formatCurrency(result.otherIncome)}</span>
          </div>
          <div style={{ marginTop: "24px", display: "flex", justifyContent: "space-between" }}>
            <button className="btn btn-outline" onClick={() => setStep(4)}>← Back</button>
            <button className="btn btn-primary" onClick={() => setStep(6)}>Next: Deductions →</button>
          </div>
        </div>
      )}

      {step === 6 && (
        <div className="card">
          <h2 className="card-title">Deductions</h2>
          <div className="section-header">
            <h3 style={{ fontSize: "1rem" }}>Select Tax Regime</h3>
            <div className="regime-toggle" style={{ width: "auto" }}>
              <button
                className={`regime-btn ${regime === "old" ? "active" : ""}`}
                onClick={() => setRegime("old")}
              >
                Old Regime
              </button>
              <button
                className={`regime-btn ${regime === "new" ? "active" : ""}`}
                onClick={() => setRegime("new")}
              >
                New Regime
              </button>
            </div>
          </div>

          {regime === "new" ? (
            <div className="info-box">
              Under New Regime, most deductions are not available. Only NPS 50,000 and Standard Deduction apply.
            </div>
          ) : (
            <>
              <h3 className="card-title">Section 80C - Max 1,50,000</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>EPF (INR)</label>
                  <input
                    type="number"
                    value={deductions80C.epf || ""}
                    onChange={(e) => setDeductions80C({ ...deductions80C, epf: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label>PPF (INR)</label>
                  <input
                    type="number"
                    value={deductions80C.ppf || ""}
                    onChange={(e) => setDeductions80C({ ...deductions80C, ppf: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label>Life Insurance Premium (INR)</label>
                  <input
                    type="number"
                    value={deductions80C.lifeInsurancePremium || ""}
                    onChange={(e) => setDeductions80C({ ...deductions80C, lifeInsurancePremium: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label>ELSS (INR)</label>
                  <input
                    type="number"
                    value={deductions80C.elss || ""}
                    onChange={(e) => setDeductions80C({ ...deductions80C, elss: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label>Home Loan Principal (INR)</label>
                  <input
                    type="number"
                    value={deductions80C.principalRepayment || ""}
                    onChange={(e) => setDeductions80C({ ...deductions80C, principalRepayment: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label>Tuition Fees (INR)</label>
                  <input
                    type="number"
                    value={deductions80C.tuitionFees || ""}
                    onChange={(e) => setDeductions80C({ ...deductions80C, tuitionFees: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
              </div>

              <h3 className="card-title" style={{ marginTop: "20px" }}>Section 80CCD - NPS</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>NPS Employee (INR)</label>
                  <input
                    type="number"
                    value={deductions80CCD.npsEmployee || ""}
                    onChange={(e) => setDeductions80CCD({ ...deductions80CCD, npsEmployee: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label>NPS Employer (INR)</label>
                  <input
                    type="number"
                    value={deductions80CCD.npsEmployer || ""}
                    onChange={(e) => setDeductions80CCD({ ...deductions80CCD, npsEmployer: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
              </div>

              <h3 className="card-title" style={{ marginTop: "20px" }}>Section 80D - Health Insurance</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Self/Family (INR)</label>
                  <input
                    type="number"
                    value={deductions80D.selfHealthInsurance || ""}
                    onChange={(e) => setDeductions80D({ ...deductions80D, selfHealthInsurance: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label>Parents (INR)</label>
                  <input
                    type="number"
                    value={deductions80D.parentHealthInsurance || ""}
                    onChange={(e) => setDeductions80D({ ...deductions80D, parentHealthInsurance: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
              </div>

              <h3 className="card-title" style={{ marginTop: "20px" }}>Other Deductions</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Section 80E - Education Loan (INR)</label>
                  <input
                    type="number"
                    value={otherDeductions.section80E || ""}
                    onChange={(e) => setOtherDeductions({ ...otherDeductions, section80E: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label>Section 80G - Donations (INR)</label>
                  <input
                    type="number"
                    value={otherDeductions.section80G || ""}
                    onChange={(e) => setOtherDeductions({ ...otherDeductions, section80G: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label>Section 80TTA - Savings Interest (INR)</label>
                  <input
                    type="number"
                    value={otherDeductions.section80TTA || ""}
                    onChange={(e) => setOtherDeductions({ ...otherDeductions, section80TTA: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                    max={10000}
                  />
                </div>
              </div>
            </>
          )}

          <div className="summary-item highlight">
            <span className="summary-label">Total Deductions</span>
            <span className="summary-value">- {formatCurrency(result.totalDeductions)}</span>
          </div>
          <div style={{ marginTop: "24px", display: "flex", justifyContent: "space-between" }}>
            <button className="btn btn-outline" onClick={() => setStep(5)}>← Back</button>
            <button className="btn btn-primary" onClick={() => setStep(7)}>Next: Review →</button>
          </div>
        </div>
      )}

      {step === 7 && (
        <div className="card">
          <h2 className="card-title">Review Your ITR</h2>
          <div className="summary-grid">
            <div className="summary-item">
              <span className="summary-label">Name</span>
              <span className="summary-value">{payer.name || "-"}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">PAN</span>
              <span className="summary-value">{payer.pan || "-"}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Assessment Year</span>
              <span className="summary-value">{payer.assessmentYear}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Regime</span>
              <span className="summary-value">{regime === "old" ? "Old" : "New"}</span>
            </div>
            <div className="summary-item" style={{ gridColumn: "1 / -1", background: "#1e293b", color: "white" }}>
              <span className="summary-label">Gross Total Income</span>
              <span className="summary-value">{formatCurrency(result.grossTotalIncome)}</span>
            </div>
          </div>

          <div className="section-divider" />
          <h3 className="card-title">Tax Calculation</h3>
          <div className="summary-grid">
            <div className="summary-item">
              <span className="summary-label">Deductions</span>
              <span className="summary-value">- {formatCurrency(result.totalDeductions)}</span>
            </div>
            <div className="summary-item" style={{ background: "#1e293b", color: "white" }}>
              <span className="summary-label">Taxable Income</span>
              <span className="summary-value">{formatCurrency(result.taxableIncome)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Tax Before Rebate</span>
              <span className="summary-value">{formatCurrency(result.taxBeforeRebate)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Rebate 87A</span>
              <span className="summary-value" style={{ color: "#16a34a" }}>- {formatCurrency(result.rebate87A)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Cess (4%)</span>
              <span className="summary-value">{formatCurrency(result.cess)}</span>
            </div>
            <div className="summary-item total">
              <span className="summary-label">{result.totalTax > 0 ? "Tax Payable" : "Refund Due"}</span>
              <span className="summary-value" style={{ color: result.totalTax > 0 ? "#fca5a5" : "#86efac" }}>
                {formatCurrency(Math.abs(result.totalTax))}
              </span>
            </div>
          </div>

          <div style={{ marginTop: "24px", display: "flex", gap: "12px" }}>
            <button className="btn btn-outline" onClick={() => setStep(6)}>← Back</button>
            <button className="btn btn-success btn-block" onClick={handleSubmit}>File ITR</button>
          </div>
        </div>
      )}
    </div>
  );
}
