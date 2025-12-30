import { useState } from "react";
import { Form, useActionData } from "react-router";

type Props = {
  error?: string;
  mode?: "login" | "signup";
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  setMode: React.Dispatch<React.SetStateAction<"login" | "signup">>;
};


export default function SignupForm({ error , mode,onSubmit,setMode}: Props) {

  return (
    <div className="mx-auto max-w-sm p-6">
    <header>
    <h1 className="text-center mt-8 text-2xl mb-7 font-bold">Welcome to Comuneo</h1>
    </header>
      <Form onSubmit={onSubmit} method="post" className="space-y-4">
      <input type="hidden" name="mode" value={mode} />
        {/* Email */}
        <div>
          <label htmlFor="email" className="block mb-1 text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Email"
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block mb-1 text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Password"
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>

        {/* Error */}
        {error && <p>{error}</p>}

        {/* Submit */}
        <button
          type="submit"
          className="w-full rounded-md bg-gray-600 py-2 font-semibold text-white hover:bg-gray-700"
        >
       {mode === "signup" ? "Sign Up" : "Login"}
        </button>
        <button type="button" onClick={() => setMode(mode === "signup" ? "login" : "signup")}>
          {mode === "signup" ? "Already have an account?     Login" : "Don't have an account?     Sign Up"}
        </button>
      </Form>
    </div>
  );
}