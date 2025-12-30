import { screen } from "@testing-library/react";
import SignupForm from "../app/components/signupForm";
import { renderWithRouter } from "./renderWithRouter";

vi.mock("react-router", async () => {
  const actual = await vi.importActual<any>("react-router");

  return {
    ...actual,
    Form: ({ children, ...props }: any) => (
      <form {...props}>{children}</form>
    ),
    useActionData: () => null,
  };
});

describe("SignupForm", () => {
  it("renders the email input", () => {
    renderWithRouter(<SignupForm setMode={()=>""}  />);
    const emailInput = screen.getByLabelText(/email/i);
    expect(emailInput).toBeInTheDocument();
  });

  it("renders the password input", () => {
    renderWithRouter(<SignupForm setMode={()=>""}/>);
    const passwordInput = screen.getByLabelText(/password/i);
    expect(passwordInput).toBeInTheDocument();
  });
});
