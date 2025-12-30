import { Client, Functions } from "appwrite";

const client = new Client()
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT!)
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID!);

const functions = new Functions(client);

export async function sendWelcomeEmail(email: string, name?: string) {

  return functions.createExecution({
    functionId: import.meta.env.VITE_APPWRITE_WELCOME_FUNCTION_ID!,
    body: JSON.stringify({ email, name }), // pass your payload here
    async: true, // run asynchronously
  });
}