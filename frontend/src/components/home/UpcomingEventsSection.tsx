import { ArrowRight } from "lucide-react";
import { PreloadLink } from "@/components/PreloadLink";
import { UPCOMING_EVENTS } from "@/constants/upcomingEvents";
import campusImage from "@/assets/campus-lawn.webp";

const inIndia = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", ...options });

const UpcomingEventsSection = () => {
  const events = UPCOMING_EVENTS.filter((e) => new Date(e.endsAt) > new Date());
  if (events.length === 0) return null;

  return (
    <section className="border-t border-gray-200 bg-gray-50 py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 md:mb-10">
          <h2 className="text-3xl font-bold tracking-tight text-[#b91c1c] sm:text-4xl md:text-5xl">
            Upcoming Events
          </h2>
          <PreloadLink
            to="/events"
            className="group inline-flex items-center gap-1.5 font-semibold text-nsut-maroon hover:text-[#990000]"
          >
            All events
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </PreloadLink>
        </div>

        <div className="space-y-6">
          {events.map((event) => (
            <article
              key={event.id}
              className="grid overflow-hidden rounded-card bg-[#731e2b] text-white lg:grid-cols-[7fr_5fr]"
            >
              <div className="flex flex-col gap-6 p-6 sm:flex-row sm:gap-10 sm:p-10 lg:p-12">
                <time dateTime={event.startsAt.slice(0, 10)} className="flex shrink-0 items-end gap-3 sm:block">
                  <span className="block text-7xl font-bold leading-[0.85] tracking-tight sm:text-8xl">
                    {inIndia(event.startsAt, { day: "numeric" })}
                  </span>
                  <span className="block text-base font-semibold leading-snug sm:mt-4 sm:text-lg">
                    {inIndia(event.startsAt, { month: "long" })}
                    <span className="block font-normal text-white/80">
                      {inIndia(event.startsAt, { weekday: "long" })}
                    </span>
                  </span>
                </time>

                <div>
                  <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{event.title}</h3>
                  <p className="mt-3 max-w-md leading-relaxed text-white/90">{event.description}</p>
                  <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-white/25 pt-5">
                    <dt className="text-white/75">Time</dt>
                    <dd className="font-semibold">{event.time ?? "To be announced"}</dd>
                    <dt className="text-white/75">Venue</dt>
                    <dd className="font-semibold">{event.venue ?? "To be announced"}</dd>
                  </dl>
                  {event.registrationUrl && (
                    <a
                      href={event.registrationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-7 inline-flex rounded-lg bg-white px-6 py-3 font-semibold text-[#731e2b] transition-colors hover:bg-gray-100"
                    >
                      Confirm attendance
                    </a>
                  )}
                </div>
              </div>
              <img
                src={campusImage}
                alt="Lawn and flower beds in front of the NSUT campus building in Dwarka"
                width="1200"
                height="700"
                loading="lazy"
                className="h-56 w-full object-cover sm:h-72 lg:h-full"
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UpcomingEventsSection;
