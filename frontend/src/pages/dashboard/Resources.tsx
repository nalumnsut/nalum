import { ExternalLink } from "lucide-react";
import Glyph from "@/components/dashboard/Glyph";
import { FadeIn } from "@/components/ui/motion";

interface ResourceLink {
  label: string;
  url: string;
}

interface ResourceSection {
  heading: string;
  description: string;
  links: ResourceLink[];
}

const RESOURCE_SECTIONS: ResourceSection[] = [
  {
    heading: "Gyansutra",
    description:
      "Structured notes and a companion app to help you prep for exams.",
    links: [
      {
        label: "Resource Doc (PDF)",
        url: "https://drive.google.com/file/d/14Uph7-vkPd4t5WmAe3JokQtCp7iWuHrz/view?usp=drivesdk",
      },
      { label: "GYAN App (iOS)", url: "https://gyansutra-18m.pages.dev" },
      {
        label: "GYAN App (Android)",
        url: "https://github.com/itshimcha/Gyan_App/releases/download/v1.2.1/gyan_r.apk",
      },
    ],
  },
  {
    heading: "Notefy",
    description: "Shared notes platform for quick revision.",
    links: [{ label: "Open Notefy", url: "https://notefyy.onrender.com" }],
  },
  {
    heading: "Fresources",
    description: "Free curated learning resources for students.",
    links: [{ label: "Open Fresources", url: "https://fresources.tech/home" }],
  },
];

export default function Resources() {
  return (
    <div className="text-foreground">
      <div className="pb-10">
        <FadeIn className="mb-6 flex flex-col gap-1.5">
          <h1 className="dash-h1">Study resources</h1>
          <p className="dash-sub">
            Handy tools and links shared by the community.
          </p>
        </FadeIn>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RESOURCE_SECTIONS.map((section) => (
            <div
              key={section.heading}
              className="dash-card dash-card-hover flex flex-col p-5"
            >
              <Glyph name="resources" active size={28} />
              <h2 className="mt-3 text-[15px] font-extrabold text-foreground">
                {section.heading}
              </h2>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {section.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {section.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gl gap-2 px-4 text-[13px]"
                  >
                    {link.label}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
