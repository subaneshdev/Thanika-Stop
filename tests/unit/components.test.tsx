import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BusTicket } from "@/components/bus-ticket";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { StatusChip } from "@/components/ui/status-chip";
import { CategoryIcon, categoryIcons } from "@/components/kolathur-vectors";
import { CATEGORIES } from "@/lib/categories";

describe("StatusChip", () => {
  it("renders Tamil and English labels", () => {
    const { rerender } = render(<StatusChip status="resolved" locale="ta" />);
    expect(screen.getByText("தீர்க்கப்பட்டது")).toBeInTheDocument();
    rerender(<StatusChip status="resolved" locale="en" />);
    expect(screen.getByText("Resolved")).toBeInTheDocument();
  });
});

describe("Field", () => {
  it("links hint and error to the control", () => {
    render(
      <Field id="street" label="Street" hint="Hint" error="Required">
        <Input />
      </Field>,
    );
    const input = screen.getByLabelText("Street");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "street-hint street-error");
  });
});

describe("BusTicket", () => {
  it("shows the ticket number and IST time", () => {
    render(
      <BusTicket
        ticketNo="KLT-2026-000123"
        issuedAt="2026-12-12T09:15:00Z"
        category="Streetlights"
        area="Kolathur"
        locale="en"
      />,
    );
    expect(screen.getByText("KLT-2026-000123")).toBeInTheDocument();
    expect(screen.getByText(/2:45\s?pm IST/i)).toBeInTheDocument();
  });
});

describe("category icons", () => {
  it("has an icon for every category", () => {
    for (const c of CATEGORIES) expect(categoryIcons[c.slug]).toBeDefined();
  });
  it("is decorative unless titled", () => {
    const { container } = render(<CategoryIcon slug="water" />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
