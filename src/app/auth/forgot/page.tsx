import { redirect } from "next/navigation";

export default function AuthForgotPage() {
  redirect("/auth?mode=forgot");
}
