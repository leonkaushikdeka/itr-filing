import { render, screen } from "@testing-library/react";
import Home from "@/app/page";

jest.mock("@/lib/dpdpa", () => ({
  ...jest.requireActual("@/lib/dpdpa"),
  hasAllRequiredConsents: jest.fn().mockResolvedValue(true),
  getAuditLog: jest.fn().mockResolvedValue([]),
}));

jest.mock("@/lib/crypto", () => ({
  encrypt: jest.fn((data: string) => Promise.resolve(data)),
  decrypt: jest.fn((data: string) => Promise.resolve(data)),
}));

describe("Home", () => {
  it("renders the ITR Filing Portal heading", () => {
    render(<Home />);
    expect(screen.getByText("ITR Filing Portal")).toBeInTheDocument();
  });

  it("renders the DPDPA compliance notice", () => {
    render(<Home />);
    expect(screen.getByText("Data Protection Notice")).toBeInTheDocument();
  });

  it("renders the File New ITR button", () => {
    render(<Home />);
    expect(screen.getByText("+ File New ITR")).toBeInTheDocument();
  });

  it("shows empty state when no ITRs are filed", () => {
    render(<Home />);
    expect(screen.getByText("No ITRs filed yet")).toBeInTheDocument();
  });
});
