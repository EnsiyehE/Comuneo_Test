import { ID } from "appwrite";
import { useState } from "react";
import { useNavigate } from "react-router";
import SignupForm from "~/components/signupForm";
import { account } from "~/lib/appwrite";
import { sendWelcomeEmail } from "~/lib/sendWelcomeEmail";

export default function SignupPage() {
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));

    try {
      if (mode === "signup") {
        try {
          const user = await account.create(
            ID.unique(),
            email,
            password
          );

          console.log("User created:", user);

          await sendWelcomeEmail(email, email.split("@")[0]);
          navigate("/home");

          setMode("login");
          alert("Signup successful! Please login.");

        } catch (err: any) {
          console.error("Signup failed:", err);
          throw new Error(err.message ?? "Signup failed");
        }
      }

        if (mode === "login") {
          // Login
          const res = await fetch("https://fra.cloud.appwrite.io/v1/account/sessions/email", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Appwrite-Project": import.meta.env.VITE_APPWRITE_PROJECT_ID,
            },
            body: JSON.stringify({ email, password }),
            credentials: "include",
          });

          const data = await res.json();
          if (!res.ok) throw new Error(data.message);

          navigate("/home");
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

  return (
      <SignupForm
        mode={mode}
        setMode={setMode}
        error={error ?? undefined}
        onSubmit={handleSubmit}
      />
    );
  }
