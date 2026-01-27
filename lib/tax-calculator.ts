export interface TaxPayerInfo {
  name: string;
  pan: string;
  email: string;
  mobile: string;
  dob: string;
  residentialStatus: "resident" | "non-resident" | "resident-not-ordinary";
  ageGroup: "below60" | "60to80" | "above80";
  gender: "male" | "female" | "other";
  category: "general" | "sc" | "st" | "obc" | "pwd";
  filingType: "original" | "revised" | "belated";
  assessmentYear: string;
  hasBusinessIncome: boolean;
}

export interface SalaryIncome {
  basicSalary: number;
  dearnessAllowance: number;
  houseRentAllowance: number;
  conveyanceAllowance: number;
  medicalAllowance: number;
  professionalTax: number;
  providentFund: number;
  gratuity: number;
  leaveEncashment: number;
  otherAllowances: number;
  exemptions: {
    hra: number;
    lta: number;
    conveyance: number;
    medical: number;
  };
}

export interface HouseProperty {
  annualValue: number;
  municipalTaxes: number;
  interestOnHousingLoan: number;
  ownershipType: "self-occupied" | "let-out" | "deemed-let-out";
  constructionType: "completed" | "under-construction";
  isJointOwner: boolean;
  shareOfOwnership: number;
}

export interface CapitalGains {
  shortTermStocks: number;
  longTermStocks: number;
  shortTermProperty: number;
  longTermProperty: number;
  otherSTCG: number;
  otherLTCG: number;
  exemptions: {
    section54: number;
    section54EC: number;
    section54F: number;
  };
}

export interface OtherIncome {
  interestFromSavings: number;
  interestFromFD: number;
  interestFromBonds: number;
  rentalIncome: number;
  familyPension: number;
  agriculturalIncome: number;
  winnings: number;
  anyOtherIncome: number;
}

export interface Deductions80C {
  lifeInsurancePremium: number;
  ppf: number;
  epf: number;
  nsc: number;
  ulip: number;
  publicProvidentFund: number;
  notifiedPensionScheme: number;
  tuitionFees: number;
  principalRepayment: number;
  elss: number;
  taxSavingFD: number;
  other: number;
}

export interface Deductions80CCD {
  npsEmployee: number;
  npsEmployer: number;
  atalPensionYojana: number;
}

export interface Deductions80D {
  selfHealthInsurance: number;
  parentHealthInsurance: number;
  preventiveHealthCheckup: number;
  selfSeniorCitizen: number;
  parentSeniorCitizen: number;
}

export interface OtherDeductions {
  section80E: number;
  section80EEA: number;
  section80EEB: number;
  section80G: number;
  section80GG: number;
  section80TTA: number;
  section80TTB: number;
  section80U: number;
  section80DD: number;
  section80DDB: number;
}

export interface ITRCalculation {
  grossSalary: number;
  exemptions: number;
  taxableSalary: number;
  housePropertyIncome: number;
  capitalGains: {
    stcg: number;
    ltcg: number;
    total: number;
  };
  otherIncome: number;
  grossTotalIncome: number;
  deductions80C: number;
  deductions80CCD: number;
  deductions80D: number;
  deductions80E: number;
  deductions80G: number;
  deductions80TTA: number;
  deductions80U: number;
  otherDeductions: number;
  totalDeductions: number;
  taxableIncome: number;
  taxBeforeRebate: number;
  rebate87A: number;
  taxAfterRebate: number;
  cess: number;
  totalTax: number;
  refund: number;
  taxPayable: number;
  amt: number;
  isAMTApplicable: boolean;
}

export interface TaxSlab {
  min: number;
  max: number | null;
  rate: number;
  tax: number;
}

export function calculateTaxReturn(
  payer: TaxPayerInfo,
  salary: SalaryIncome,
  house: HouseProperty,
  gains: CapitalGains,
  other: OtherIncome,
  deductions80C: Deductions80C,
  deductions80CCD: Deductions80CCD,
  deductions80D: Deductions80D,
  otherDeductions: OtherDeductions,
  regime: "old" | "new"
): ITRCalculation {
  const ay = parseInt(payer.assessmentYear.split("-")[0]);
  const isFY2425 = ay === 2025;

  let grossSalary = salary.basicSalary + salary.dearnessAllowance +
    salary.houseRentAllowance + salary.conveyanceAllowance +
    salary.medicalAllowance + salary.otherAllowances +
    salary.gratuity + salary.leaveEncashment;

  grossSalary += salary.professionalTax;

  let exemptions = 0;
  if (salary.exemptions.hra > 0) {
    exemptions += Math.min(
      salary.exemptions.hra,
      salary.houseRentAllowance,
      calculateHRAMinimum(
        salary.basicSalary,
        salary.houseRentAllowance,
        salary.exemptions.hra,
        payer.ageGroup
      )
    );
  }

  exemptions += Math.min(salary.exemptions.lta, salary.basicSalary * 0.1);
  exemptions += Math.min(salary.exemptions.conveyance, 9600);
  exemptions += Math.min(salary.exemptions.medical, 15000);

  let taxableSalary = Math.max(0, grossSalary - exemptions);

  if (isFY2425) {
    taxableSalary = Math.max(0, taxableSalary - 50000);
  }

  let housePropertyIncome = 0;
  if (house.annualValue > 0 || house.interestOnHousingLoan > 0) {
    if (house.ownershipType === "self-occupied") {
      const annualValue = house.annualValue - house.municipalTaxes;
      const deduction30Percent = Math.max(0, annualValue) * 0.3;
      const interest = house.interestOnHousingLoan;
      housePropertyIncome = -Math.min(interest, 200000);
    } else if (house.ownershipType === "let-out") {
      const annualValue = house.annualValue - house.municipalTaxes;
      const deduction30Percent = annualValue * 0.3;
      housePropertyIncome = Math.max(0, annualValue - deduction30Percent - house.interestOnHousingLoan);
    } else if (house.ownershipType === "deemed-let-out") {
      const notionalRent = house.annualValue;
      const deduction30Percent = notionalRent * 0.3;
      housePropertyIncome = Math.max(0, notionalRent - deduction30Percent - house.interestOnHousingLoan);
    }

    if (house.isJointOwner) {
      housePropertyIncome *= house.shareOfOwnership / 100;
    }
  }

  const stcgStocks = gains.shortTermStocks * 0.3;
  const stcgProperty = gains.shortTermProperty * 0.3;
  const stcgOther = gains.otherSTCG * 0.3;
  const stcg = stcgStocks + stcgProperty + stcgOther;

  const indexationFactor = isFY2425 ? 1.31 : 1.29;
  const ltcgStocks = gains.longTermStocks * 0.125;
  const ltcgProperty = gains.longTermProperty * (gains.longTermProperty > 0 ?
    (gains.longTermProperty * indexationFactor) * 0.2 : 0.2);
  const ltcgOther = gains.otherLTCG * 0.125;
  const totalLTCG = ltcgStocks + ltcgProperty + ltcgOther;

  const capitalGains = {
    stcg,
    ltcg: Math.max(0, totalLTCG - gains.exemptions.section54 - gains.exemptions.section54EC - gains.exemptions.section54F),
    total: stcg + Math.max(0, totalLTCG - gains.exemptions.section54 - gains.exemptions.section54EC - gains.exemptions.section54F),
  };

  let otherIncome = other.interestFromSavings + other.interestFromFD + other.interestFromBonds;
  otherIncome += other.rentalIncome * 0.7;
  otherIncome += other.familyPension + other.winnings + other.anyOtherIncome;
  otherIncome += other.agriculturalIncome;

  const grossTotalIncome = taxableSalary + housePropertyIncome + capitalGains.total + otherIncome;

  let deductions80CVal = 0;
  if (regime === "old") {
    deductions80CVal = Math.min(
      salary.providentFund +
      deductions80C.lifeInsurancePremium +
      deductions80C.ppf +
      deductions80C.nsc +
      deductions80C.ulip +
      deductions80C.publicProvidentFund +
      deductions80C.notifiedPensionScheme +
      deductions80C.tuitionFees +
      deductions80C.principalRepayment +
      deductions80C.elss +
      deductions80C.taxSavingFD +
      deductions80C.other,
      150000
    );
  }

  let deductions80CCDVal = 0;
  if (regime === "old") {
    const npsLimit = Math.min(
      deductions80CCD.npsEmployee + deductions80CCD.npsEmployer,
      payer.hasBusinessIncome ? 200000 : Math.min(deductions80CCD.npsEmployee + deductions80CCD.npsEmployer, salary.basicSalary * 0.10)
    );
    deductions80CCDVal = npsLimit;
  }

  let deductions80DVal = 0;
  if (regime === "old") {
    const selfLimit = payer.ageGroup === "above80" || payer.ageGroup === "60to80" ? 50000 : 25000;
    const parentLimit = deductions80D.parentSeniorCitizen ? 50000 : 25000;
    deductions80DVal = Math.min(
      Math.min(deductions80D.selfHealthInsurance, selfLimit) +
      Math.min(deductions80D.selfSeniorCitizen, 50000) +
      Math.min(deductions80D.parentHealthInsurance, parentLimit) +
      Math.min(deductions80D.parentSeniorCitizen, 50000) +
      Math.min(deductions80D.preventiveHealthCheckup, 5000),
      payer.ageGroup === "above80" ? 100000 : 50000
    );
  }

  let deductions80EVal = 0;
  if (regime === "old") {
    deductions80EVal = Math.min(otherDeductions.section80E, 300000);
  }

  const deductions80GVal = regime === "old" ? Math.min(otherDeductions.section80G, grossTotalIncome * 0.10) : 0;
  const deductions80TTAVal = regime === "old" ? Math.min(otherDeductions.section80TTA, 10000) : 0;
  const deductions80UVal = regime === "old" ? otherDeductions.section80U : 0;

  const totalDeductions = deductions80CVal + deductions80CCDVal + deductions80DVal +
    deductions80EVal + deductions80GVal + deductions80TTAVal + deductions80UVal;

  const taxableIncome = Math.max(0, grossTotalIncome - totalDeductions);

  const taxBeforeRebate = calculateTaxSlabs(taxableIncome, regime, payer.ageGroup);

  let rebate87A = 0;
  if (taxableIncome <= 500000) {
    rebate87A = Math.min(taxBeforeRebate, 12500);
  }

  let taxAfterRebate = Math.max(0, taxBeforeRebate - rebate87A);
  const cess = taxAfterRebate * 0.04;
  const totalTax = taxAfterRebate + cess;

  const amt = calculateAMT(grossTotalIncome, deductions80CVal + deductions80CCDVal);
  const isAMTApplicable = amt > totalTax;

  return {
    grossSalary,
    exemptions,
    taxableSalary,
    housePropertyIncome,
    capitalGains,
    otherIncome,
    grossTotalIncome,
    deductions80C: deductions80CVal,
    deductions80CCD: deductions80CCDVal,
    deductions80D: deductions80DVal,
    deductions80E: deductions80EVal,
    deductions80G: deductions80GVal,
    deductions80TTA: deductions80TTAVal,
    deductions80U: deductions80UVal,
    otherDeductions: 0,
    totalDeductions,
    taxableIncome,
    taxBeforeRebate,
    rebate87A,
    taxAfterRebate,
    cess,
    totalTax,
    refund: totalTax < 0 ? Math.abs(totalTax) : 0,
    taxPayable: totalTax > 0 ? totalTax : 0,
    amt,
    isAMTApplicable,
  };
}

function calculateHRAMinimum(basic: number, hra: number, exemption: number, ageGroup: string): number {
  const rentPaidExcess = Math.max(0, exemption - (basic * 0.1));
  const hraReceived = hra;
  const metroCities = ["Delhi", "Mumbai", "Chennai", "Kolkata", "Bengaluru", "Hyderabad", "Pune"];
  const metroMultiplier = 0.5;
  const nonMetroMultiplier = 0.4;

  const metroLimit = basic * metroMultiplier;
  const nonMetroLimit = basic * nonMetroMultiplier;

  return Math.min(hraReceived, rentPaidExcess, metroLimit);
}

function calculateTaxSlabs(income: number, regime: string, ageGroup: string): number {
  const seniorThreshold = ageGroup === "60to80" ? 300000 : ageGroup === "above80" ? 500000 : 250000;
  const superSeniorThreshold = ageGroup === "above80" ? 500000 : 1000000;

  let tax = 0;
  let remaining = income;

  if (regime === "new") {
    const slabs: TaxSlab[] = [
      { min: 0, max: 300000, rate: 0, tax: 0 },
      { min: 300001, max: 600000, rate: 0.05, tax: 0 },
      { min: 600001, max: 900000, rate: 0.10, tax: 0 },
      { min: 900001, max: 1200000, rate: 0.15, tax: 0 },
      { min: 1200001, max: 1500000, rate: 0.20, tax: 0 },
      { min: 1500001, max: null, rate: 0.25, tax: 0 },
    ];

    for (const slab of slabs) {
      if (remaining <= 0) break;
      const slabMin = slab.min;
      const slabMax = slab.max || Infinity;
      const taxableInSlab = Math.min(remaining, slabMax - slabMin + 1);
      tax += taxableInSlab * slab.rate;
      remaining -= taxableInSlab;
    }
  } else {
    if (income <= seniorThreshold) {
      tax = 0;
    } else if (income <= 500000) {
      tax = (income - seniorThreshold) * 0.05;
    } else if (income <= 1000000) {
      tax = (500000 - seniorThreshold) * 0.05 + (income - 500000) * 0.20;
    } else {
      tax = (500000 - seniorThreshold) * 0.05 + (1000000 - 500000) * 0.20 + (income - 1000000) * 0.30;
    }
  }

  return Math.round(tax);
}

function calculateAMT(grossTotalIncome: number, deductions: number): number {
  const amtIncome = grossTotalIncome - deductions;
  const amtThreshold = 2000000;
  if (amtIncome <= amtThreshold) return 0;

  const tax = amtIncome * 0.225;
  return Math.round(tax);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getAgeGroupFromDOB(dob: string): "below60" | "60to80" | "above80" {
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  if (age >= 80) return "above80";
  if (age >= 60) return "60to80";
  return "below60";
}
