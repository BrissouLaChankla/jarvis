import { redirect } from "next/navigation";
import { Nav } from "../nav";
import { isSignedIn } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DashLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isSignedIn())) {
    redirect("/login");
  }

  return (
    <div className="shell">
      <Nav />
      {children}
    </div>
  );
}
