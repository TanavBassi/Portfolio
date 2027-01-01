import { redirect } from "next/navigation";
import { AuthError, CredentialsSignin } from "next-auth";
import { signIn } from "@/lib/auth";
import PasswordField from "@/components/ui/PasswordField";

const MESSAGES: Record<string, string> = {
  password: "Wrong email or password.",
  wait: "Too many attempts. Wait 15 minutes, then try again.",
  tables: "The database has no tables yet. Run npm run db:deploy and npm run db:seed. Your password isn't the problem.",
  database: "The site can't use its database, so it couldn't check your login. Check DATABASE_URL and the server logs. Your password isn't the problem.",
};

function reasonFor(err: AuthError) {
  if (err instanceof CredentialsSignin) return err.code === "wait" ? "wait" : "password";
  const cause = err.cause?.err as { code?: string } | undefined;
  return cause?.code === "P2021" ? "tables" : "database";
}

async function loginAction(formData: FormData) {
  "use server";

  const email = formData.get("email");
  const password = formData.get("password");
  const callbackUrl = formData.get("callbackUrl");

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: typeof callbackUrl === "string" && callbackUrl ? callbackUrl : "/admin",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      const query = callbackUrl ? `&callbackUrl=${encodeURIComponent(String(callbackUrl))}` : "";
      redirect(`/admin/login?error=${reasonFor(err)}${query}`);
    }
    throw err;
  }
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const { callbackUrl, error } = await searchParams;

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4">
      <form
        action={loginAction}
        className="w-full max-w-sm flex flex-col gap-4 rounded-xl border border-white/10 bg-secondary/40 p-8"
      >
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Admin login</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your portfolio&apos;s content.</p>
        </div>

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">
            {MESSAGES[error] ?? MESSAGES.password}
          </p>
        )}

        <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />

        <label className="flex flex-col gap-1 text-sm text-foreground">
          Email
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="rounded-md border border-white/10 bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </label>

        <PasswordField name="password" label="Password" autoComplete="current-password" />

        <button
          type="submit"
          className="mt-2 rounded-md bg-primary text-primary-foreground text-sm font-medium py-2 hover:bg-primary/80 transition-colors"
        >
          Sign in
        </button>
      </form>
    </main>
  );
}
