export interface ITRData {
  pan: string;
  name: string;
  email: string;
  mobile: string;
  dob: string;
  assessmentYear: string;
  regime: "old" | "new";
  income: {
    salary: number;
    houseProperty: number;
    capitalGains: number;
    otherIncome: number;
  };
  deductions: {
    section80C: number;
    section80D: number;
    section80TTA: number;
    section80E: number;
    other: number;
  };
}

export interface TaxResult {
  grossTotalIncome: number;
  totalDeductions: number;
  taxableIncome: number;
  taxBeforeCess: number;
  cess: number;
  totalTax: number;
  refund: number;
  taxPayable: number;
}

export function calculateTax(data: ITRData): TaxResult {
  const grossTotalIncome =
    data.income.salary +
    data.income.houseProperty +
    data.income.capitalGains +
    data.income.otherIncome;

  let totalDeductions = 0;

  if (data.regime === "old") {
    totalDeductions =
      data.deductions.section80C +
      data.deductions.section80D +
      data.deductions.section80TTA +
      data.deductions.section80E +
      data.deductions.other;
  }

  const taxableIncome = Math.max(0, grossTotalIncome - totalDeductions);

  const taxBeforeCess = calculateTaxSlab(taxableIncome, data.regime);
  const cess = taxBeforeCess * 0.04;
  const totalTax = taxBeforeCess + cess;

  const refund = totalTax < 0 ? Math.abs(totalTax) : 0;
  const taxPayable = totalTax > 0 ? totalTax : 0;

  return {
    grossTotalIncome,
    totalDeductions,
    taxableIncome,
    taxBeforeCess,
    cess,
    totalTax,
    refund,
    taxPayable,
  };
}

function calculateTaxSlab(income: number, regime: "old" | "new"): number {
  if (regime === "new") {
    if (income <= 300000) return 0;
    if (income <= 600000) return (income - 300000) * 0.05;
    if (income <= 900000) return 15000 + (income - 600000) * 0.1;
    if (income <= 1200000) return 45000 + (income - 900000) * 0.15;
    if (income <= 1500000) return 90000 + (income - 1200000) * 0.2;
    return 150000 + (income - 1500000) * 0.25;
  } else {
    if (income <= 250000) return 0;
    if (income <= 500000) return (income - 250000) * 0.05;
    if (income <= 1000000) return 12500 + (income - 500000) * 0.2;
    return 112500 + (income - 1000000) * 0.3;
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getAgeGroup(dob: string): string {
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  if (age >= 60) return "senior";
  if (age >= 80) return "super-senior";
  return "normal";
}
