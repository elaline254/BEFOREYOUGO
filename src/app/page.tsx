import Link from "next/link";

const categories = [
  "Furniture & bedding",
  "Electronics",
  "Kitchen",
  "Books & learning",
  "Clothing",
  "Home essentials",
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-[#123B35]">
          BEFORE<span className="text-[#E7A83E]">YOUGO</span>
        </Link>
        <span className="rounded-full border border-[#d9dfd9] px-4 py-2 text-xs font-semibold text-[#52615b]">
          Starting in Kisii County
        </span>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 pb-20 pt-14 md:grid-cols-[1.15fr_0.85fr] md:items-center md:pt-24">
        <div>
          <p className="mb-5 inline-flex rounded-full bg-[#e8f0ec] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#123B35]">
            Your local second-hand marketplace
          </p>
          <h1 className="max-w-2xl text-5xl leading-[1.06] font-extrabold tracking-tight text-[#123B35] md:text-7xl">
            Find it nearby. <span className="text-[#D5962E]">Check before you go.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-[#66736F]">
            Discover useful pre-loved items around your campus, town and county.
            Know where an item is before you make the trip.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <span className="rounded-xl bg-[#123B35] px-6 py-3.5 text-sm font-bold text-white">
              Marketplace coming together
            </span>
            <span className="rounded-xl border border-[#d9dfd9] px-6 py-3.5 text-sm font-semibold text-[#123B35]">
              Built for local communities
            </span>
          </div>
          <p className="mt-5 text-xs text-[#7a8580]">
            Browse by county and locality. Exact pickup details stay private.
          </p>
        </div>

        <div className="rounded-[2rem] border border-[#e3e5dc] bg-white p-6 shadow-[0_24px_80px_rgba(18,59,53,0.08)] md:p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#7a8580]">Explore categories</p>
              <h2 className="mt-2 text-2xl font-bold text-[#123B35]">What are you looking for?</h2>
            </div>
            <span className="rounded-full bg-[#fff3dc] px-3 py-1.5 text-xs font-bold text-[#8a5b13]">KES</span>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-3">
            {categories.map((category, index) => (
              <div
                key={category}
                className="rounded-2xl border border-[#e8ebe5] bg-[#fbfcf9] p-4"
              >
                <span className="mb-5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f0ec] text-sm font-extrabold text-[#123B35]">
                  0{index + 1}
                </span>
                <p className="text-sm font-semibold text-[#263238]">{category}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs leading-5 text-[#7a8580]">
            Listings and live search will appear here as the first marketplace
            features are connected.
          </p>
        </div>
      </section>

      <footer className="border-t border-[#e2e5dd] px-6 py-7">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 text-xs text-[#7a8580] sm:flex-row">
          <span>© {new Date().getFullYear()} BEFOREYOUGO</span>
          <span>Find it nearby. Check before you go.</span>
        </div>
      </footer>
    </main>
  );
}
