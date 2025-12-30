import { Client, Account, Databases,ID, type Models, TablesDB } from "appwrite";

export const client = new Client()
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);
export const tablesDB = new TablesDB(client);

export { ID }; // ID helper to generate unique IDs for users, documents, rows, etc.
// Type for Appwrite user
export type AppwriteUser = Models.User<Models.Preferences>;
