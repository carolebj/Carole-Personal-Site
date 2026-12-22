type AdvisoryContent = {
  bullets?: string[];
  targetAudience?: string[];
  whatIsIncluded?: string[];
  concreteApplications?: string[];
};

// CMS service lists have independent editors. Never pair a partial list
// with the wrong deliverables: fall back to the standalone service copy.
export function advisoryFormats(content: AdvisoryContent) {
  const { bullets = [], targetAudience = [], whatIsIncluded = [], concreteApplications = [] } = content;
  if (![bullets, targetAudience, whatIsIncluded, concreteApplications].every(
    list => list.length === 3 && list.every(item => item.trim()),
  )) return [];
  return bullets.map((title, index) => ({
    title, need: targetAudience[index], method: whatIsIncluded[index], result: concreteApplications[index],
  }));
}
