import { redirect } from "next/navigation";
import { auth } from "../../../auth";
import { db } from "@/lib/db";
import { admin } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const AdminPage = async () => {
  const session = await auth();
  if (!session) {
    redirect("/");
  }
  const userId = Number(session?.user?.id);
  const user = await db.query.admin.findFirst({
    where: eq(admin.id, userId),
  });

  return <h1>Hi {user?.name}</h1>;
};

export default AdminPage;
