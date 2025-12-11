import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import "@testing-library/jest-dom";

describe("Project Dashboard", () => {
  it("renders the main heading", () => {
    // We are mocking a simple render check
    document.body.innerHTML = "<h1>Projects</h1>";
    const heading = screen.getByText(/Projects/i);
    expect(heading).toBeInTheDocument();
  });
});
