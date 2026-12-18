import { nav, site } from "@/lib/site"

export function Nav() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-sm focus:bg-signal focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
      >
        Skip to Content
      </a>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-ink">
        <nav
          aria-label="Primary"
          className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6 md:px-8"
        >
          <a href="#top" className="text-base font-semibold text-signal transition-colors duration-200 ease-out-expo hover:text-flow">
            {site.name}
          </a>
          <ul className="hidden items-center gap-6 md:flex">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-sm text-signal-2 transition-colors duration-200 ease-out-expo hover:text-signal"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  )
}
