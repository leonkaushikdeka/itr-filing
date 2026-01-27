# ITR Filing - Indian Tax Return Application

<div align="center">

![License](https://img.shields.io/github/license/leonkaushikdeka/itr-filing)
![Version](https://img.shields.io/github/package-json/v/leonkaushikdeka/itr-filing)
![Node Version](https://img.shields.io/node/v)
![Last Commit](https://img.shields.io/github/last-commit/leonkaushikdeka/itr-filing)
![Issues](https://img.shields.io/github/issues/leonkaushikdeka/itr-filing)
![Pull Requests](https://img.shields.io/github/issues-pr/leonkaushikdeka/itr-filing)

**A modern, DPDPA 2023 compliant Indian Tax Return Filing Application built with Next.js 14**

[Features](#features) • [Quick Start](#quick-start) • [Documentation](#documentation) • [Contributing](#contributing) • [Support](#support)

</div>

---

## About

ITR Filing is a comprehensive web application for filing Indian Income Tax Returns. Built with privacy-first architecture and full DPDPA 2023 compliance, it provides a secure and user-friendly interface for Indian taxpayers to calculate and file their tax returns.

## Features

### Core Features
- **Tax Calculation**: Calculate income tax under both old and new tax regimes
- **Deductions Support**: Comprehensive support for tax deductions (80C, 80D, 80TTA, etc.)
- **Age-based Slabs**: Automatic tax slab selection based on age
- **Regime Comparison**: Compare tax liability under old vs new regimes
- **Real-time Calculations**: Instant tax calculations as you input data

### Compliance & Security
- **DPDPA 2023 Compliant**: Full compliance with Digital Personal Data Protection Act
- **Consent Management**: Granular consent for data processing
- **Data Rights**: Built-in support for data access, correction, and erasure requests
- **Audit Trail**: Complete audit trail for all data operations
- **Security Headers**: Comprehensive security headers implementation

### Developer Experience
- **TypeScript**: Full TypeScript support for type safety
- **Testing**: Jest setup with React Testing Library
- **Code Quality**: ESLint and Prettier configurations
- **Docker Support**: Containerized development and production builds
- **CI/CD Ready**: GitHub Actions workflows support

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 14 (App Router) |
| **Language** | TypeScript 5 |
| **UI** | React 18 |
| **Styling** | CSS Modules |
| **Testing** | Jest + React Testing Library |
| **Containerization** | Docker |
| **Compliance** | DPDPA 2023 |

## Quick Start

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0 or yarn >= 1.22.0

### Installation

```bash
# Clone the repository
git clone https://github.com/leonkaushikdeka/itr-filing.git
cd itr-filing

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

### Docker Setup

```bash
# Development
docker-compose up dev

# Production
docker-compose up -d
```

## Project Structure

```
itr-filing/
├── .github/
│   ├── issue-templates/    # GitHub issue templates
│   └── pull_request_template.md
├── app/
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── itr/               # ITR filing pages
├── lib/
│   ├── dpdpa.ts           # DPDPA compliance utilities
│   ├── tax.ts             # Tax type definitions
│   └── tax-calculator.ts  # Tax calculation logic
├── .eslintrc.json         # ESLint configuration
├── .prettierrc            # Prettier configuration
├── .gitignore             # Git ignore rules
├── jest.config.ts         # Jest configuration
├── jest.setup.ts          # Jest setup file
├── Dockerfile             # Production Dockerfile
├── Dockerfile.dev         # Development Dockerfile
├── docker-compose.yml     # Docker Compose configuration
├── tsconfig.json          # TypeScript configuration
├── package.json           # Project dependencies
├── LICENSE                # MIT License
├── README.md              # This file
└── CHANGELOG.md           # Change log
```

## API Reference

### Tax Calculator

```typescript
import { calculateTax, TaxInput } from './lib/tax-calculator';

interface TaxInput {
  grossSalary: number;
  housePropertyIncome: number;
  capitalGains: number;
  otherIncome: number;
  deductions80C: number;
  deductions80D: number;
  deductions80TTA: number;
  otherDeductions: number;
  age: 'below60' | '60to80' | 'above80';
  regime: 'old' | 'new';
}

const result = calculateTax(input);
// Returns: TaxResult with tax liability and breakdown
```

### DPDPA Utilities

```typescript
import { 
  createConsentRecord, 
  getConsentStatus, 
  requestDataDeletion 
} from './lib/dpdpa';

// Create consent record
await createConsentRecord({
  userId: 'user123',
  purpose: 'tax_filing',
  consentGiven: true,
});

// Check consent status
const hasConsent = await getConsentStatus('user123', 'tax_filing');

// Request data deletion
await requestDataDeletion('user123');
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint errors |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check code formatting |
| `npm run type-check` | Run TypeScript type checking |
| `npm test` | Run tests |
| `npm run test:coverage` | Run tests with coverage |

## Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# Application
NEXT_PUBLIC_APP_NAME=ITR Filing
NEXT_PUBLIC_APP_URL=http://localhost:3000

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Feature Flags
NEXT_PUBLIC_ENABLE_ANALYTICS=false
NEXT_PUBLIC_ENABLE_DPDPA_CONSENT=true
```

## DPDPA 2023 Compliance

This application implements comprehensive DPDPA 2023 compliance:

### Key Features

- **Consent Management**
  - Granular consent for each data processing purpose
  - No bundled consent (each purpose separate)
  - Consent expiration and renewal
  - Complete audit trail

- **Data Rights**
  - Right to Access: Export all user data
  - Right to Rectification: Correct inaccurate data
  - Right to Erasure: Complete data deletion
  - Right to be Informed: Clear privacy notices

- **Data Protection**
  - Data minimization principles
  - Purpose limitation
  - Storage limitation
  - Data localization support

### Compliance Implementation

```typescript
import { DPDPACompliance } from './lib/dpdpa';

const compliance = new DPDPACompliance();

// Check if processing is allowed
const canProcess = compliance.canProcess(userId, 'tax_filing');

// Grant consent
await compliance.grantConsent(userId, {
  purpose: 'tax_filing',
  dataCategories: ['income', 'deductions'],
  expiryDays: 365,
});

// Withdraw consent
await compliance.withdrawConsent(userId, 'tax_filing');

// Export user data
const userData = await compliance.exportUserData(userId);

// Delete user data
await compliance.deleteUserData(userId);
```

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Writing Tests

Create test files with `.test.tsx` or `.spec.tsx` extension:

```typescript
import { render, screen } from '@testing-library/react';
import TaxCalculator from './TaxCalculator';

describe('TaxCalculator', () => {
  it('calculates tax correctly', () => {
    render(<TaxCalculator />);
    // Test implementation
  });
});
```

## Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## Code of Conduct

This project follows our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Security

For security vulnerabilities, please read our [Security Policy](SECURITY.md) and report issues responsibly.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- **Documentation**: [Wiki](https://github.com/leonkaushikdeka/itr-filing/wiki)
- **Issues**: [GitHub Issues](https://github.com/leonkaushikdeka/itr-filing/issues)
- **Discussions**: [GitHub Discussions](https://github.com/leonkaushikdeka/itr-filing/discussions)
- **Email**: leonkaushikdeka@example.com

## Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [React](https://reactjs.org/) - A JavaScript library for building user interfaces
- [TypeScript](https://www.typescriptlang.org/) - TypeScript is JavaScript with syntax for types
- [Jest](https://jestjs.io/) - Delightful JavaScript Testing
