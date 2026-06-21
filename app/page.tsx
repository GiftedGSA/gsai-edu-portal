import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UserCircle, GraduationCap, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function LoginGatewayPage() {
  const roles = [
    {
      title: "Admin",
      path: "/login/admin",
      icon: ShieldCheck,
      desc: "System management access",
    },
    {
      title: "Teacher",
      path: "/login/teacher",
      icon: UserCircle,
      desc: "Classroom and results portal",
    },
    {
      title: "Student",
      path: "/login/student",
      icon: GraduationCap,
      desc: "View results and attendance",
    },
  ];

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        {roles.map((role) => (
          <Link href={role.path} key={role.title}>
            <Card className="hover:border-blue-500 transition-colors cursor-pointer shadow-sm hover:shadow-md">
              <CardHeader className="text-center">
                <role.icon className="w-12 h-12 mx-auto text-blue-600 mb-2" />
                <CardTitle>{role.title} Login</CardTitle>
                <CardDescription>{role.desc}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
