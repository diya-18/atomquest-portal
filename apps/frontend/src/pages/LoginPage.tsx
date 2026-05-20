import { FormEvent, useState } from "react";
import { LockKeyhole, Mail } from "lucide-react";
import { useLogin } from "../hooks/useAuth";
import { Button, Input } from "../components/ui";

const demoUsers = [
  ["Employee", "employee@atomquest.local"],
  ["Manager", "manager@atomquest.local"],
  ["Admin", "admin@atomquest.local"]
];

export function LoginPage() {
  const login = useLogin();
  const [email, setEmail] = useState("employee@atomquest.local");
  const [password, setPassword] = useState("Password123!");

  function submit(event: FormEvent) {
    event.preventDefault();
    login.mutate({ email, password });
  }

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#f6f7fb] lg:grid-cols-[1.1fr_0.9fr]">
      <section className="flex min-h-[360px] flex-col justify-between bg-ink px-8 py-8 text-white">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-md bg-rose font-bold">AQ</div>
          <div>
            <div className="font-bold">AtomQuest</div>
            <div className="text-sm text-[#c8d1e2]">Performance cycle command center</div>
          </div>
        </div>
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold leading-tight">Goals, approvals, check-ins, and audit trails in one working portal.</h1>
          <p className="mt-4 max-w-xl text-base text-[#d8deea]">
            Built for quick hackathon demos with real roles, seeded data, and live backend validation.
          </p>
        </div>
      </section>
      <section className="flex items-center justify-center px-5 py-10">
        <form onSubmit={submit} className="w-full max-w-md rounded-lg border border-line bg-white p-5 shadow-soft">
          <h2 className="text-xl font-bold text-ink">Sign in</h2>
          <p className="mt-1 text-sm text-muted">Use a demo account to enter the portal.</p>
          <label className="mt-5 block text-sm font-semibold text-ink">
            Email
            <div className="relative mt-2">
              <Mail className="absolute left-3 top-3 text-muted" size={16} />
              <Input className="pl-9" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
          </label>
          <label className="mt-4 block text-sm font-semibold text-ink">
            Password
            <div className="relative mt-2">
              <LockKeyhole className="absolute left-3 top-3 text-muted" size={16} />
              <Input className="pl-9" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </div>
          </label>
          {login.isError && <p className="mt-3 text-sm font-semibold text-rose">Login failed. Seed data may need to be loaded.</p>}
          <Button className="mt-5 w-full" disabled={login.isPending}>{login.isPending ? "Signing in..." : "Sign in"}</Button>
          <div className="mt-5 grid gap-2">
            {demoUsers.map(([label, demoEmail]) => (
              <button
                className="rounded-md border border-line px-3 py-2 text-left text-sm hover:bg-oat"
                key={demoEmail}
                type="button"
                onClick={() => setEmail(demoEmail)}
              >
                <span className="font-semibold text-ink">{label}</span>
                <span className="ml-2 text-muted">{demoEmail}</span>
              </button>
            ))}
          </div>
        </form>
      </section>
    </div>
  );
}
