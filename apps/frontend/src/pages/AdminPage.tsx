import { Activity, CalendarPlus, Users } from "lucide-react";
import { useState } from "react";
import { Button, Input, Panel, Select } from "../components/ui";
import { useAuditLogs, useCycles } from "../hooks/usePortalData";
import { api } from "../lib/api";

export function AdminPage() {
  const cycles = useCycles();
  const auditLogs = useAuditLogs();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Admin Console</h1>
        <p className="text-sm text-muted">Configure cycles, create users, and inspect audit activity.</p>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel>
          <h2 className="flex items-center gap-2 font-bold text-ink"><CalendarPlus size={18} /> Cycles</h2>
          <div className="mt-4 space-y-2">
            {cycles.data?.map((cycle) => (
              <div className="flex justify-between rounded-md border border-line px-3 py-2 text-sm" key={cycle.id}>
                <span className="font-semibold text-ink">{cycle.name}</span>
                <span className="text-muted">{cycle.status}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <h2 className="flex items-center gap-2 font-bold text-ink"><Users size={18} /> Quick user create</h2>
          <form
            className="mt-4 grid gap-3"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              setFeedback(null);
              setIsSubmitting(true);

              try {
                const { data } = await api.post<{ user: { email: string; name: string; role: string } }>("/admin/users", {
                  name: form.get("name"),
                  email: form.get("email"),
                  password: form.get("password"),
                  role: form.get("role")
                });

                setFeedback({
                  type: "success",
                  message: `Created ${data.user.email} as ${data.user.role.toLowerCase()}`
                });
                event.currentTarget.reset();
              } catch (error) {
                const message = error instanceof Error ? error.message : "Unable to create user";
                setFeedback({ type: "error", message });
              } finally {
                setIsSubmitting(false);
              }
            }}
          >
            <Input name="name" placeholder="Name" required />
            <Input name="email" type="email" placeholder="Email" required />
            <Input name="password" type="password" placeholder="Password" required />
            <Select name="role" defaultValue="EMPLOYEE">
              <option value="EMPLOYEE">Employee</option>
              <option value="MANAGER">Manager</option>
              <option value="ADMIN">Admin</option>
            </Select>
            {feedback && (
              <p className={feedback.type === "success" ? "text-sm font-semibold text-emerald-600" : "text-sm font-semibold text-rose-600"}>
                {feedback.message}
              </p>
            )}
            <Button disabled={isSubmitting}>{isSubmitting ? "Creating..." : "Create user"}</Button>
          </form>
        </Panel>
      </div>
      <Panel>
        <h2 className="flex items-center gap-2 font-bold text-ink"><Activity size={18} /> Audit log</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase text-muted">
              <tr><th className="py-2">Action</th><th>Entity</th><th>Actor</th><th>Created</th></tr>
            </thead>
            <tbody>
              {(auditLogs.data as Array<Record<string, string>> | undefined)?.slice(0, 12).map((log) => (
                <tr className="border-b border-line" key={log.id}>
                  <td className="py-2 font-semibold text-ink">{log.action}</td>
                  <td>{log.entityType}</td>
                  <td>{log.actorId}</td>
                  <td>{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
