import { databases } from "./appwrite";
import { ID } from "appwrite";

const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

export async function createUser(data: {
  name: string;
  email: string;
  age?: number;
}) {
  return databases.createDocument(
    DATABASE_ID,
    COLLECTION_ID,
    ID.unique(),
    data
  );
}

export async function listUsers() {
  return databases.listDocuments(
    DATABASE_ID,
    COLLECTION_ID
  );
}
