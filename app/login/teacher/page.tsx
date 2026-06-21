import LoginForm from "@/components/LoginForm";

export default function TeacherLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md border border-gray-100">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-800">Staff Portal</h1>
        </div>

        <LoginForm type="teacher" />

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Having trouble logging in? Contact the Admin office.</p>
        </div>
      </div>
    </main>
  );
}
