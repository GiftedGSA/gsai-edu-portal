"use client";

import { useActionState, useEffect } from "react";
import { loginAction } from "@/app/actions/auth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState = {
  error: "",
  success: false,
};

export default function LoginForm({
  type,
}: {
  type: "admin" | "teacher" | "student";
}) {
  const [state, action, isPending] = useActionState(loginAction, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      router.push(`/${type}`);
    }
  }, [state, router, type]);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="type" value={type} />

      <Input name="username" placeholder="Enter ID" required />
      <Input name="password" type="password" placeholder="Password" required />

      {state?.error && (
        <p className="text-red-500 text-sm font-medium">{state.error}</p>
      )}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Authenticating..." : "Sign In"}
      </Button>
    </form>
  );
}
