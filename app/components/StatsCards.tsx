
type StatsCardsProps = {
  requests: {
    status: string;
  }[];
};

export default function StatsCards({ requests }: StatsCardsProps) {
  const stats = [
    {
      label: "Total Requests",
      value: requests.length,
    },
    {
      label: "Pending Review",
      value: requests.filter((r) => r.status === "Submitted").length,
    },
    {
      label: "Approved",
      value: requests.filter((r) => r.status === "Approved").length,
    },
    {
      label: "Drafts",
      value: requests.filter((r) => r.status === "Draft").length,
    },
  ];

  return (
    <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <p className="text-sm text-slate-500">{stat.label}</p>
          <h3 className="mt-3 text-3xl font-bold">{stat.value}</h3>
        </div>
      ))}
    </div>
  );
}
