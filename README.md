# ITR Filing - Indian Tax Return Filing Application

A modern Next.js application for filing Indian Income Tax Returns (ITR) with built-in DPDPA 2023 compliance and tax calculation support.

## Features

- **Tax Calculation**: Calculate income tax under both old and new tax regimes
- **DPDPA 2023 Compliance**: Built-in consent management and data protection features
- **Form Support**: Support for various ITR forms (ITR-1, ITR-2, etc.)
- **Modern UI**: Clean, responsive interface built with React and TypeScript

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: CSS Modules
- **Compliance**: DPDPA 2023

## Getting Started

### Prerequisites

- Node.js >= 18
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/leonkaushikdeka/itr-filing.git
cd itr-filing

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`

## Project Structure

```
itr-filing/
├── app/
│   ├── itr/           # ITR forms and filing pages
│   ├── globals.css    # Global styles
│   ├── layout.tsx     # Root layout
│   └── page.tsx       # Home page
├── lib/
│   ├── dpdpa.ts       # DPDPA compliance utilities
│   ├── tax.ts         # Tax type definitions
│   └── tax-calculator.ts  # Tax calculation logic
├── public/
├── package.json
└── README.md
```

## DPDPA 2023 Compliance

This application includes built-in DPDPA compliance features:

- Consent management for data processing
- Right to data access and erasure
- Data localization support
- Audit trail capabilities

## API Reference

### Tax Calculation

```typescript
import { calculateTax, TaxInput } from './lib/tax-calculator';

const input: TaxInput = {
  grossSalary: 1000000,
  housePropertyIncome: 0,
  capitalGains: 0,
  otherIncome: 0,
  deductions80C: 150000,
  deductions80D: 25000,
  deductions80TTA: 10000,
  otherDeductions: 0,
  age: 'below60',
  regime: 'old'
};

const result = calculateTax(input);
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## License

MIT License

## Author

Leon Kaushik Deka
