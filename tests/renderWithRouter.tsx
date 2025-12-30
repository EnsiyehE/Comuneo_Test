import { MemoryRouter } from "react-router";
import { render } from "@testing-library/react";

export function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}
