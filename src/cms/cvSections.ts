type Pair = { fr: string; en: string };
export type CvSection = {
  id: string;
  position?: number;
  category: "experience" | "education" | "language" | "skill" | "award" | "volunteer";
  title: Pair;
  organization?: string;
  school?: Pair;
  period?: Pair;
  highlights?: Pair[];
  description?: Pair;
  region?: Pair;
  support?: Pair;
  certificate?: string;
  href?: string;
  campaign?: Pair;
  workSlug?: string;
  metrics?: Pair[];
};

type Source = typeof import("../app/i18n/locales/fr").default.cv | typeof import("../app/i18n/locales/en").default.cv;
const pair = (fr: string, en: string) => ({ fr, en });
const list = (fr: readonly string[], en: readonly string[]) => fr.map((v,i) => pair(v,en[i]));

export function buildCvSections(fr: Source, en: Source): CvSection[] {
  const rows: CvSection[] = [];
  fr.experiences.forEach((job, i) => {
    const other = en.experiences[i];
    const result = fr.results.find(r => r.organization === job.organization);
    const translation = en.results.find(r => r.organization === other.organization);
    rows.push({
      id: "job-" + job.organization.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-"),
      category: "experience", title: pair(job.title,other.title), organization: job.organization,
      period: pair(job.period,other.period), highlights: list(job.bullets,other.bullets),
      ...(result && translation && "campaign" in result && "campaign" in translation ? {
        campaign: pair(result.campaign,translation.campaign), workSlug: result.workSlug,
        description: pair(result.description,translation.description),
      } : {}),
      metrics: result?.metrics.map(([value,label],j) =>
        pair(value+" | "+label, translation!.metrics[j].join(" | "))) ?? [],
    });
  });
  fr.qualifications.forEach(([year,course,school],i) => rows.push({
    id: "education-"+i, category:"education", school: pair(school,en.qualifications[i][2]), period: pair(year,year),
    title: pair(course,en.qualifications[i][1]),
  }));
  fr.languageLevels.forEach((name,i) => rows.push({
    id:"language-"+i,category:"language",title:pair(name,en.languageLevels[i]),
  }));
  fr.expertise.forEach((item,i) => rows.push({
    id:"skill-"+i,category:"skill",title:pair(item.field,en.expertise[i].field),
    highlights:list(item.tags,en.expertise[i].tags),
  }));
  fr.awards.forEach((item,i) => {
    const other = en.awards[i];
    rows.push({id:"award-"+i, category:"award",title:pair(item.title,other.title),
      period:pair(item.year,other.year),region:pair(item.region,other.region),
      description:pair(item.issuer,other.issuer),support:pair(item.support,other.support),certificate:item.certificate});
  });
  fr.volunteerWork.forEach((item,i) => rows.push({
    id:"volunteer-"+i,category:"volunteer",title:pair(item.name,en.volunteerWork[i].name),
    description:pair(item.detail,en.volunteerWork[i].detail),href:"href" in item ? item.href : undefined,
  }));
  return rows.map((row, position) => ({ ...row, position }));
}

export function readCv(rows: CvSection[], language: "fr" | "en") {
  const text = (v?: Pair) => v?.[language]?.trim() || v?.fr || "";
  const group = (category: CvSection["category"]) => rows.filter(row => row.category === category);
  const jobs = group("experience");
  const link = (value?: string) => value && /^(https:\/\/|\/certificates\/)/i.test(value) ? value : undefined;
  return {
    levels: group("language").map(row => text(row.title)),
    experiences: jobs.map(row => ({id:row.id,title:text(row.title),organization:row.organization ?? "",
      period:text(row.period),bullets:(row.highlights ?? []).map(text).filter(Boolean)})),
    results: jobs.filter(row => row.metrics?.length || text(row.campaign) || text(row.description)).map(row => ({
      id:row.id,workSlug:row.workSlug,campaign:text(row.campaign),description:text(row.description),
      metrics:(row.metrics ?? []).map(text).filter(Boolean).map(line => {
        const [value,...label] = line.split("|");
        return [value.trim(),label.join("|").trim()] as const;
      }),
    })),
    qualifications:group("education").map(row => [text(row.period),text(row.title),text(row.school),link(row.certificate)] as const),
    expertise:group("skill").map(row => ({field:text(row.title),tags:(row.highlights ?? []).map(text).filter(Boolean)})),
    awards:group("award").map(row => ({year:text(row.period),title:text(row.title),region:text(row.region),
      issuer:text(row.description),support:text(row.support),certificate:link(row.certificate)})),
    volunteering:group("volunteer").map(row => ({name:text(row.title),detail:text(row.description),href:link(row.href)})),
  };
}
