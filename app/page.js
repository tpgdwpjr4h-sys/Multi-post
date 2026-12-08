const platforms = ["TikTok", "Instagram", "Facebook", "YouTube"];

export default function Dashboard() {
  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-bold">CreatorHub</h1>
      <h2 className="mt-6 mb-2 font-semibold">Your accounts</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {platforms.map((name) => (
          <div key={name} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="font-medium">{name}</p>
            <p className="text-sm text-slate-500">Not connected</p>
          </div>
        ))}
      </div>
    </main>
  );
}
