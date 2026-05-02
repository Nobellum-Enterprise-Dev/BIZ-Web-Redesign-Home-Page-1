import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface Subscriber {
  id: string;
  email: string;
  subscribedAt: string;
}

async function fetchSubscribers(): Promise<Subscriber[]> {
  const res = await fetch("/api/admin/subscribers", { credentials: "include" });
  if (res.status === 401) throw new Error("Unauthorized");
  if (!res.ok) throw new Error("Failed to load subscribers");
  return res.json() as Promise<Subscriber[]>;
}

async function deleteSubscriber(id: string): Promise<void> {
  const res = await fetch(`/api/admin/subscribers/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) {
    const body = (await res.json()) as { message?: string };
    throw new Error(body.message ?? "Failed to delete subscriber");
  }
}

export default function SubscribersPage() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery<Subscriber[], Error>({
    queryKey: ["/api/admin/subscribers"],
    queryFn: fetchSubscribers,
    retry: false,
  });

  const deleteMutation = useMutation<void, Error, string>({
    mutationFn: deleteSubscriber,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/admin/subscribers"] }),
  });

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-CA", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-500">
        Loading subscribers…
      </div>
    );
  }

  if (error) {
    const isAuth = error.message === "Unauthorized";
    return (
      <div className="flex flex-col items-center justify-center h-48 gap-2">
        <p className="text-red-500 font-medium">
          {isAuth
            ? "Admin login required to view subscribers."
            : "Failed to load subscribers."}
        </p>
        {isAuth && (
          <p className="text-sm text-gray-500">
            Log in via the admin portal to access this page.
          </p>
        )}
      </div>
    );
  }

  const rows = data ?? [];

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Newsletter Subscribers</h1>
        <span className="text-sm text-gray-500">{rows.length} total</span>
      </div>

      {deleteMutation.error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {deleteMutation.error.message}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="border rounded-lg p-12 text-center text-gray-400">
          No subscribers yet. Share the site to start building your list!
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Email</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Subscribed</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((sub, i) => {
                const isPending =
                  deleteMutation.isPending && deleteMutation.variables === sub.id;
                return (
                  <tr key={sub.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="px-4 py-3 text-gray-900">{sub.email}</td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(sub.subscribedAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          if (confirm(`Remove ${sub.email} from the list?`)) {
                            deleteMutation.mutate(sub.id);
                          }
                        }}
                        disabled={isPending}
                        className="text-red-500 hover:text-red-700 text-xs font-medium disabled:opacity-40"
                      >
                        {isPending ? "Removing…" : "Remove"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
