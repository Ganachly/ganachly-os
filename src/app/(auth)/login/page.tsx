import { LoginForm } from "@/modules/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="space-y-4">
      {params.error === "auth_callback_failed" ? (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
        >
          That verification or recovery link expired or was already used. Please
          sign in or request a fresh link.
        </div>
      ) : null}
      <LoginForm nextPath={params.next} />
    </div>
  );
}
