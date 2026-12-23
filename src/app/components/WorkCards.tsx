import { workIcons } from "../workIcons";
import { ArrowRightIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { Link } from "../routing/LocalizedLink";
import { useTranslation } from "react-i18next";
import { workHref, type PublishedWork } from "../portfolioWork";

function BrickCorner() {
  return (
    <svg aria-hidden="true" viewBox="0 0 150 78" className="pointer-events-none absolute bottom-0 right-0 w-[36%] max-w-44 opacity-75 transition-opacity group-hover:opacity-100">
      {[[131, 0], [78, 18], [114, 18], [59, 36], [95, 36], [131, 36], [6, 54], [42, 54], [78, 54], [114, 54], [23, 72], [59, 72], [95, 72], [131, 72]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="33" height="15" rx="4" fill="currentColor" opacity={[0.16, 0.1, 0.32, 0.18, 0.42][i % 5]} />
      ))}
    </svg>
  );
}

export function WorkCards({ projects, heading: Heading = "h2", gallery = false }: { projects: readonly PublishedWork[]; heading?: "h2" | "h3"; gallery?: boolean }) {
  const { t } = useTranslation();

  const lead = gallery ? projects.filter(project => project.headline) : [];
  const ordered = gallery ? [...lead, ...projects.filter(project => !project.headline)] : projects;
  const regularCount = ordered.length - lead.length;
  return (
    <ul className={gallery ? "grid gap-5 md:grid-cols-2 lg:grid-cols-6" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"}>
      {ordered.map((project, index) => {
        const { copy } = project;
        const Icon = workIcons.find(item => item.value === project.icon)?.Icon ?? SparklesIcon;
        const wide = gallery && project.headline;
        const oddLead = wide && lead.length % 2 === 1 && index === lead.length - 1;
        const tail = regularCount % 3;
        const span = oddLead ? "md:col-span-2 lg:col-span-6" : wide ? "lg:col-span-3" :
          index < ordered.length - tail ? "lg:col-span-2" : tail === 2 ? "lg:col-span-3" : "lg:col-span-6";
        const tone = project.tone === "peach"
          ? `${wide ? "bg-[#faecdf] dark:bg-[#35271f]" : "bg-surface-panel"} text-[#984a22] dark:text-[#ffc899]`
          : `${wide ? "bg-surface-accent-muted" : "bg-surface-panel"} text-text-accent`;
        return (
          <li key={project.slug} className={gallery ? `flex min-w-0 ${span} ${regularCount % 2 ? "last:md:max-lg:col-span-2" : ""}` : "flex"}>
            <Link
              to={workHref(project.slug)}
              className={gallery
                ? `group relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border border-border-subtle p-6 transition-colors hover:border-border-accent ${wide ? "sm:p-8" : ""} ${tone}`
                : "group flex min-w-0 flex-1 flex-col rounded-2xl border border-border-subtle bg-surface-page p-5 transition-colors hover:border-border-accent hover:bg-surface-panel sm:p-6"}
            >
              {gallery ? (
                <>
                  {project.bricks && <BrickCorner />}
                  <p className="flex items-center gap-3 text-sm font-semibold">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-current/10">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    {copy.discipline}
                  </p>
                </>
              ) : <p className="text-sm font-medium text-text-accent">{copy.discipline}</p>}
              <Heading className={`font-serif leading-tight text-text-primary ${wide ? "mt-5 text-3xl sm:text-4xl" : gallery ? "mt-5 text-2xl" : "mt-2 text-2xl"}`}>{copy.title}</Heading>
              <p className={`mt-3 flex-1 leading-relaxed text-text-secondary ${gallery ? "mb-10" : "mb-4"}`}>{copy.summary}</p>
              <span className="inline-flex min-h-8 items-center gap-2 font-semibold text-text-accent group-hover:underline group-hover:underline-offset-4">
                {t("work.viewProject")}
                <ArrowRightIcon className="size-4 shrink-0" aria-hidden="true" />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
