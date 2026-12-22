import { COMPANIES } from "@/lib/testimonials";

export default function LovedBy() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-5 pt-16 sm:px-6 md:pt-20">
      <h2 className="text-center text-sm font-medium text-muted-foreground">
        Loved by developers at
      </h2>
      <ul className="grid grid-cols-2 items-center justify-items-center gap-x-12 gap-y-8 sm:grid-cols-3 lg:flex lg:w-full lg:justify-between">
        {COMPANIES.map(({ name, logo, height }) => (
          <li key={name}>
            <img
              src={logo}
              alt={name}
              style={{ height }}
              className="w-auto opacity-55 dark:invert"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
