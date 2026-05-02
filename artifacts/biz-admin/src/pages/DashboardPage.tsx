import { useQuery } from "@tanstack/react-query";
import { Images, Users, Scan, Clock } from "lucide-react";

type Stats = {
  galleryImages: number;
  facesIndexed: number;
  personsTagged: number;
  pendingClusters: number;
};

function StatCard({
  label,
  value,
  icon: Icon,
  sub,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  sub?: string;
}) {
  return (
    <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-zinc-400 text-sm font-medium">{label}</p>
        <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center">
          <Icon className="w-4 h-4 text-zinc-300" />
        </div>
      </div>
      <div>
        <p className="text-white text-3xl font-bold">{value}</p>
        {sub && <p className="text-zinc-600 text-xs mt-1">{sub}</p>}
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { data: stats, isLoading } = useQuery<Stats>({
    queryKey: ["/api/dashboard/stats"],
    refetchInterval: 10000,
  });

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="mb-8">
        <h1 className="text-white text-2xl font-bold">Dashboard</h1>
        <p className="text-zinc-500 text-sm mt-1">Overview of your BIZ site content and face tagging progress</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bg-zinc-900 border border-white/10 rounded-2xl p-6 h-32 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <StatCard
            label="Gallery Images"
            value={stats?.galleryImages ?? 0}
            icon={Images}
            sub="Total uploaded images"
          />
          <StatCard
            label="Faces Indexed"
            value={stats?.facesIndexed ?? 0}
            icon={Scan}
            sub="Detected face descriptors"
          />
          <StatCard
            label="Persons Tagged"
            value={stats?.personsTagged ?? 0}
            icon={Users}
            sub="Named individuals"
          />
          <StatCard
            label="Pending Clusters"
            value={stats?.pendingClusters ?? 0}
            icon={Clock}
            sub="Clusters awaiting names"
          />
        </div>
      )}

      <div className="mt-8 bg-zinc-900 border border-white/10 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-3">Getting Started</h2>
        <ol className="flex flex-col gap-3 text-sm text-zinc-400">
          <li className="flex gap-3">
            <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">1</span>
            <span>Go to <strong className="text-white">Gallery Manager</strong> to upload your event photos</span>
          </li>
          <li className="flex gap-3">
            <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">2</span>
            <span>Visit <strong className="text-white">Face Tagging</strong>, click "Process Images" to detect faces</span>
          </li>
          <li className="flex gap-3">
            <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">3</span>
            <span>Click "Cluster Faces" then tag each cluster with a person's name</span>
          </li>
          <li className="flex gap-3">
            <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">4</span>
            <span>Use <strong className="text-white">Content Manager</strong> to manage press releases and events</span>
          </li>
        </ol>
      </div>
    </div>
  );
}
