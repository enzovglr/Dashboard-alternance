export default function StatsCards({ stats }) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-7">
      {stats.map((stat, index) => {
        const Icon = stat.icon;

        return (
          <article
            key={stat.title}
            className="panel-muted animate-fade-up p-5"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <div
              className={`inline-flex rounded-2xl bg-gradient-to-br p-3 text-slate-950 dark:text-white ${stat.accent}`}
            >
              <Icon size={20} />
            </div>
            <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
              {stat.title}
            </p>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              {stat.value}
            </p>
          </article>
        );
      })}
    </section>
  );
}
