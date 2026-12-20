import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { workHref, type WorkCopy, type WorkProject } from "../portfolioWork";

export function WorkCards({ projects, heading: Heading = "h2" }: { projects: readonly WorkProject[]; heading?: "h2" | "h3" }) {
  const { t } = useTranslation();

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => {
        const copy = t(`work.projects.${project.slug}`, { returnObjects: true }) as WorkCopy;
        return (
          <li key={project.slug} className="flex">
            <Link
              to={workHref(project.slug)}
              className="group flex min-w-0 flex-1 flex-col rounded-2xl border border-border-subtle bg-surface-page p-5 transition-colors hover:border-border-accent hover:bg-surface-panel sm:p-6"
            >
              <p className="text-sm font-medium text-text-accent">{copy.discipline}</p>
              <Heading className="mt-2 font-serif text-2xl leading-tight text-text-primary">{copy.title}</Heading>
              <p className="mb-4 mt-3 flex-1 leading-relaxed text-text-secondary">{copy.summary}</p>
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
