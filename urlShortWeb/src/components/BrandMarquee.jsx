/**
 * Horizontal brand strip for the landing page. Uses `.brand-marquee-*` in global.css.
 * `brands`: { name: string, detail: string }[]
 */
export function BrandMarquee({ brands = [] }) {
  const loop = [...brands, ...brands]

  return (
    <div className="brand-marquee-outer brand-marquee-mask overflow-hidden py-2">
      <div className="brand-marquee-track flex w-max items-stretch gap-10 px-4 sm:gap-14">
        {loop.map((brand, i) => (
          <div
            key={`${brand.name}-${i}`}
            className="flex w-[200px] shrink-0 flex-col justify-center rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 text-left shadow-sm dark:border-neutral-700 dark:bg-black sm:w-[220px]"
          >
            <p className="text-sm font-semibold text-[#111111] dark:text-neutral-100">{brand.name}</p>
            <p className="mt-0.5 text-xs leading-snug text-neutral-500 dark:text-neutral-400">{brand.detail}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
