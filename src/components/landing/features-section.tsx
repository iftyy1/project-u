const FEATURES = [
  {
    title: "Verified Campus Community",
    description:
      "Only verified university users can buy or sell, keeping every transaction safer and more trusted.",
  },
  {
    title: "Smart Pre-Order Flow",
    description:
      "Reserve meals ahead of time, pick your preferred slot, and skip long lines between classes.",
  },
  {
    title: "Fast Local Discovery",
    description:
      "Find popular homemade food around your campus instantly, with live updates from active sellers.",
  },
];

export function FeaturesSection() {
  return (
    <section className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-4 sm:px-6 sm:pb-20 lg:px-10 lg:pt-8">
      <div className="mb-8 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-sky-700">
          Why students choose CampusEats
        </p>
        <h2 className="mt-2 font-heading text-3xl text-slate-900 sm:text-4xl">
          Designed for campus speed
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {FEATURES.map((feature) => (
          <article
            key={feature.title}
            className="rounded-2xl border border-sky-100 bg-white/85 p-5 shadow-sm backdrop-blur transition-transform hover:-translate-y-0.5"
          >
            <h3 className="font-heading text-xl text-slate-900">{feature.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {feature.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
