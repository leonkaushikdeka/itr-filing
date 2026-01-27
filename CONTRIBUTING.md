# Contributing to ITR Filing

Thank you for your interest in contributing to ITR Filing! This document provides guidelines and instructions for contributing.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [Submitting Changes](#submitting-changes)
- [Style Guidelines](#style-guidelines)
- [Testing](#testing)
- [Documentation](#documentation)

## Code of Conduct

This project follows our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm or yarn
- Git

### Setting Up Development Environment

1. Fork the repository on GitHub
2. Clone your fork locally:
   ```bash
   git clone https://github.com/YOUR-USERNAME/itr-filing.git
   cd itr-filing
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create a branch for your feature:
   ```bash
   git checkout -b feature/amazing-new-feature
   ```

## Development Process

1. Make your changes
2. Run tests: `npm test`
3. Run linting: `npm run lint`
4. Format code: `npm run format`
5. Build the project: `npm run build`

## Submitting Changes

1. Commit your changes with a clear commit message
2. Push to your fork: `git push origin feature/amazing-new-feature`
3. Create a Pull Request against the `main` branch
4. Fill in the PR template completely
5. Wait for review and address any feedback

## Style Guidelines

### TypeScript

- Use TypeScript for all new code
- Avoid `any` type when possible
- Use interfaces for object shapes
- Use types for unions, intersections, and primitives

### React Components

- Use functional components with hooks
- Use proper TypeScript types for props
- Follow the component structure: imports, types, component, exports
- Use meaningful component and variable names

### CSS/Styling

- Use CSS modules or Tailwind (if implemented)
- Follow BEM naming convention for custom CSS
- Keep styles scoped and modular

## Testing

- Write tests for new features
- Ensure all tests pass before submitting
- Aim for meaningful test coverage
- Use descriptive test names

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## Documentation

- Update README.md for new features
- Add JSDoc comments for functions and components
- Update API documentation for endpoints
- Add inline comments for complex logic

## Questions?

- Open an issue for questions
- Check existing issues and discussions
- Contact maintainers at leonkaushikdeka@example.com
