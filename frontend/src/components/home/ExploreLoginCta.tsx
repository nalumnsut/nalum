import { ArrowRight } from "lucide-react";
import { PreloadLink } from "@/components/PreloadLink";
import { NETWORK_STATS } from "@/constants/networkStats";

const destinations = [
  {
    figure: NETWORK_STATS.alumni,
    unit: "alumni",
    title: "Find your batchmates",
    description: "Look people up by name, batch, branch or company.",
    to: "/benefits/alumni-directory",
  },
  {
    figure: NETWORK_STATS.countries,
    unit: "countries",
    title: "See who lives near you",
    description: "Open the alumni map and zoom in on your city.",
    to: "/map",
  },
  {
    figure: NETWORK_STATS.companies,
    unit: "companies",
    title: "See where alumni work",
    description: "Browse the companies by industry.",
    to: "/communities/industries",
  },
  {
    figure: NETWORK_STATS.clubs,
    unit: "clubs and societies",
    title: "Look up your old society",
    description: "Every active club on campus, in one list.",
    to: "/communities/clubs",
  },
];

const ExploreLoginCta = () => (
  <section className="bg-white py-16 md:py-24">
    <div className="container mx-auto max-w-7xl px-4">
      <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-[#b91c1c] sm:text-4xl md:text-5xl">
            Start Exploring Today
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-gray-700 md:text-lg">
            Have a look around first. A free account unlocks full profiles,
            contact details and search filters.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <p className="order-last text-sm text-gray-600 lg:order-first">
            Already registered?{" "}
            <PreloadLink
              to="/login"
              className="font-semibold text-nsut-maroon underline underline-offset-4 hover:text-[#990000]"
            >
              Login
            </PreloadLink>
          </p>
          <PreloadLink
            to="/signup"
            className="inline-flex items-center justify-center rounded-lg bg-nsut-maroon px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#990000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nsut-maroon focus-visible:ring-offset-2"
          >
            Create Account
          </PreloadLink>
        </div>
      </div>

      {/* Rows on phones, four ruled columns from lg */}
      <ul className="mt-10 divide-y divide-gray-300 border-y border-gray-300 md:mt-12 lg:grid lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        {destinations.map((item) => (
          <li key={item.to} className="lg:px-7 lg:first:pl-0 lg:last:pr-0">
            <PreloadLink
              to={item.to}
              className="group grid h-full grid-cols-[6.5rem_1fr_auto] items-center gap-4 py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nsut-maroon sm:grid-cols-[11rem_1fr_auto] sm:gap-6 sm:py-6 lg:flex lg:flex-col lg:items-start lg:gap-7 lg:py-8"
            >
              <span>
                <span className="block text-2xl font-bold leading-none tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
                  {item.figure}
                </span>
                <span className="mt-1.5 block text-xs text-gray-600 sm:text-sm lg:mt-2 lg:text-base">
                  {item.unit}
                </span>
              </span>
              <span>
                <span className="block text-base font-semibold text-gray-900 transition-colors group-hover:text-nsut-maroon sm:text-lg">
                  {item.title}
                  <ArrowRight
                    aria-hidden
                    className="ml-2 hidden h-4 w-4 align-[-2px] text-nsut-maroon transition-transform group-hover:translate-x-1 lg:inline"
                  />
                </span>
                <span className="mt-0.5 block text-sm leading-relaxed text-gray-600 sm:text-base">
                  {item.description}
                </span>
              </span>
              <ArrowRight
                aria-hidden
                className="h-5 w-5 text-gray-400 transition group-hover:translate-x-1 group-hover:text-nsut-maroon lg:hidden"
              />
            </PreloadLink>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default ExploreLoginCta;
