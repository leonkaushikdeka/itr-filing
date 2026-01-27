# Security Policy

## Supported Versions

We actively maintain the following versions for security updates:

| Version | Supported          |
|---------|-------------------|
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

We take the security of ITR Filing seriously. If you believe you have found a security vulnerability, please report it responsibly.

### How to Report

1. **Do NOT** open a public issue
2. Email us at: leonkaushikdeka@example.com
3. Include:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Your contact information (optional)

### What to Expect

- We will acknowledge your report within 24-48 hours
- We will provide an initial assessment within 5 business days
- You will be kept informed of progress
- We will not take legal action against responsible disclosure

## Security Best Practices

### DPDPA 2023 Compliance

This application implements DPDPA 2023 compliance:

- **Consent Management**: Granular consent for data processing
- **Data Minimization**: Only collect necessary data
- **Purpose Limitation**: Data used only for stated purposes
- **Storage Limitation**: Data retention policies enforced
- **Integrity & Confidentiality**: Encryption at rest and in transit

### Recommended Security Measures

1. Keep Node.js updated
2. Use HTTPS in production
3. Implement proper CORS policies
4. Use environment variables for secrets
5. Enable rate limiting on APIs
6. Regular security audits
7. Dependency vulnerability scanning

## Security Updates

Security updates will be released as:
- Patch versions for critical vulnerabilities
- Announcements in releases
- Security advisories on GitHub

## Attribution

We thank security researchers who responsibly disclose vulnerabilities and help improve our security posture.
