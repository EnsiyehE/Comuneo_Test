import { redirect } from "react-router";

export async function loader() {
  return redirect("/signup");
}
export default function Index() { return null; }