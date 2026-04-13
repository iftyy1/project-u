const METRICS = [
  { value: "15 min", label: "Avg. pickup prep" },
  { value: "100%", label: "Campus verified users" },
  { value: "24/7", label: "Order tracking updates" },
];

export function MetricsSection() {
  return (
    <section className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
      {METRICS.map((metric) => (
        <div
          key={metric.label}
          className="rounded-2xl border border-sky-100 bg-white/85 p-4 text-left shadow-sm backdrop-blur"
        >
          <p className="font-heading text-2xl text-slate-900">{metric.value}</p>
          <p className="text-sm text-slate-600">{metric.label}</p>
        </div>
      ))}
    </section>
  );
}
