import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { identityExamples } from "../src/app/pages/serviceFolios.ts";
import { portfolioWork } from "../src/app/portfolioWork.ts";
import { identityContextFields, identityLogoContext, identityScopeForFocus, recommendIdentity } from "../src/app/serviceJourney/visualIdentityScope.ts";
import { CLIENT_BRIEF_TEMPLATES } from "../shared/client-brief-contract.js";
import { offers, offerSlugs, isOffer, selectChoice, describeAnswer } from "../src/app/serviceJourney/offerModel.ts";
import { orient, orientationSummary } from "../src/app/serviceJourney/orientationRules.ts";
import { common, editorial, startingQuestions } from "../src/app/serviceJourney/offerQuestions.ts";
import { planBrief } from "../src/app/serviceJourney/offerBriefPlan.ts";
import { aiDiagnosticPlan, recommendAiAdvisory } from "../src/app/serviceJourney/aiAdvisoryDiagnostic.ts";

const fields = (plan: ReturnType<typeof planBrief>) => plan.sections.flatMap(s => s.fields);
const keys = (plan: ReturnType<typeof planBrief>) => fields(plan).map(x => x.field.key);
const filled = (plan: ReturnType<typeof planBrief>) => fields(plan).filter(x => x.filled).map(x => x.field.key);

test("five stable public routes, without reassigning historical audit data", () => {
  assert.equal(offerSlugs.length, 5);
  for (const slug of offerSlugs.filter(slug => slug !== "conseil-accompagnement-ia")) {
    assert.equal(CLIENT_BRIEF_TEMPLATES[offers[slug].id].slug, slug);
  }
  assert.equal(offers["conseil-accompagnement-ia"].id, "ai-advisory");
  for (const slug of ["audit-conseil", "audit-advice", "audit-consulting", "__proto__", "constructor"]) {
    assert.equal(isOffer(slug), false);
  }
  assert.equal(CLIENT_BRIEF_TEMPLATES["audit-advice"].slug, "audit-consulting");
});

test("orientation favours the concrete need; uncertainty does not become a default sale", () => {
  const goal = "publish-consistently";
  assert.equal(orient(goal, "production"), "creation-contenus");
  assert.equal(orient(goal, "visibility"), "communication-digitale");
  assert.equal(orient(goal, "direction"), "strategie-editoriale");
  assert.equal(orient("prepare-launch", "identity"), "identite-visuelle");
  assert.equal(orient(goal, "ai"), "conseil-accompagnement-ia");
  assert.equal(orient(goal, "diagnosis", "unknown"), undefined);
  assert.equal(orient(goal, "diagnosis", "audit-consulting"), undefined);
  assert.equal(orient(goal, "diagnosis", "creation-contenus"), "creation-contenus");
  assert.equal(orient(goal, "constructor"), undefined);
  assert.equal(orient("", "identity"), undefined);
});

test("AI diagnostic routes eight concrete cases without opaque scoring", () => {
  const cases = [
    [{ aiSetting: ["individual"], aiScope: ["communication"], aiHelp: ["method"], aiMaturity: ["none"] }, { kind: "ai", modality: "advice" }],
    [{ aiSetting: ["independent"], aiScope: ["communication"], aiHelp: ["method"], aiFoundations: ["missing"], aiBlockers: ["voice"] }, { kind: "other", other: "strategie-editoriale" }],
    [{ aiSetting: ["team"], aiScope: ["communication"], aiHelp: ["training"] }, { kind: "none" }],
    [{ aiSetting: ["organisation"], aiScope: ["communication"], aiHelp: ["team-support"], aiSensitivity: ["often"], aiRules: ["none"] }, { kind: "ai", modality: "tailored" }],
    [{ aiSetting: ["independent"], aiScope: ["communication"], aiHelp: ["production"] }, { kind: "other", other: "creation-contenus" }],
    [{ aiSetting: ["team"], aiScope: ["communication"], aiHelp: ["team-support"], aiSensitivity: ["none"], aiRules: ["written"] }, { kind: "ai", modality: "tailored" }],
    [{ aiSetting: ["organisation"], aiScope: ["operations"], aiHelp: ["method"] }, { kind: "none" }],
    [{ aiSetting: ["individual"], aiScope: ["communication"], aiHelp: ["specific"], aiMaturity: ["structured"] }, { kind: "ai", modality: "advice" }],
  ] as const;
  for (const [answers, expected] of cases) {
    const result = recommendAiAdvisory(answers);
    for (const [key, value] of Object.entries(expected)) assert.equal(result[key as keyof typeof result], value);
  }
});

test("AI diagnostic exits early for out-of-scope requests and adds team safeguards only when relevant", () => {
  const early = aiDiagnosticPlan({ aiSetting: ["individual"], aiScope: ["operations"], aiHelp: ["method"] });
  assert.deepEqual(early.sections.map(section => section.id), ["start", "recommendation"]);
  const team = aiDiagnosticPlan({ aiSetting: ["team"], aiScope: ["communication"], aiHelp: ["assessment"] });
  const solo = aiDiagnosticPlan({ aiSetting: ["individual"], aiScope: ["communication"], aiHelp: ["assessment"] });
  assert.ok(team.sections.flatMap(section => section.fields).some(item => item.field.key === "aiRules"));
  assert.ok(!solo.sections.flatMap(section => section.fields).some(item => item.field.key === "aiRules"));
});

test("carry orientation across languages only for the matching need", () => {
  const guide = { goal: "prepare-launch", need: "identity", detail: "" };
  assert.equal(orientationSummary(guide, "identite-visuelle", false), "Préparer un lancement · Une image reconnaissable");
  assert.match(orientationSummary(guide, "identite-visuelle", true), /Prepare a launch/);
  assert.equal(orientationSummary(guide, "communication-digitale", false), "");
  assert.equal(orientationSummary({ ...guide, chosen: "creation-contenus" }, "identite-visuelle", false), "");
  const open = { ...guide, need: "diagnosis", detail: "unknown" };
  assert.match(orientationSummary(open, "orientation", false), /À préciser ensemble/);
});

test("single-choice, caps and mutually exclusive uncertain answers", () => {
  assert.deepEqual(selectChoice(common.stage, ["idea"], "established"), ["established"]);
  assert.deepEqual(selectChoice(editorial.voice, ["expert", "warm"], "direct"), ["expert", "warm"]);
  assert.deepEqual(selectChoice(editorial.voice, ["expert", "warm"], "unknown"), ["unknown"]);
  assert.deepEqual(selectChoice(editorial.voice, ["unknown"], "direct"), ["direct"]);
  assert.equal(describeAnswer(editorial.voice, ["direct", "expert"], false), "Expert · Direct");
  assert.equal(describeAnswer(common.stage, ["idea"], true), "Early idea");
});

test("editorial review hides old answers but restores them if the need returns", () => {
  const answers = { currentState: ["revision"], existingStrategyIssues: ["tone"], businessObjective: ["clarity"], voice: ["expert"] };
  const first = planBrief("strategie-editoriale", false, answers);
  assert.ok(filled(first).includes("existingStrategyIssues"));
  assert.ok(filled(first).includes("voice"));
  const second = planBrief("strategie-editoriale", false, { ...answers, currentState: ["none"], businessObjective: ["regularity"] });
  assert.ok(!filled(second).includes("existingStrategyIssues"));
  assert.ok(!filled(second).includes("voice"));
  assert.deepEqual(filled(planBrief("strategie-editoriale", false, answers)), filled(first));
});

test("manual changes survive a different suggestion, including declining all items", () => {
  const answers = { engagementType: ["event"], eventDate: ["15 juin"], coverage: ["onsite"], eventLocation: ["Cotonou"] };
  const initial = planBrief("communication-digitale", false, answers);
  assert.ok(filled(initial).includes("eventLocation"));
  const remote = planBrief("communication-digitale", false, { ...answers, coverage: ["remote"] });
  assert.ok(!keys(remote).includes("eventLocation"));
  const manual = { items: ["community"], suggested: initial.suggestion.items };
  const next = planBrief("communication-digitale", false, { ...answers, engagementType: ["launch"] }, manual);
  assert.equal(next.changed, true);
  assert.ok(keys(next).includes("communityManagementLevel"));
  assert.ok(!keys(next).includes("eventDate") && !keys(next).includes("campaigns"));
  const rejected = planBrief("communication-digitale", false, answers, { ...manual, items: [] });
  assert.ok(keys(rejected).includes("openScope"));
  assert.ok(!keys(rejected).includes("eventDate"));
});

test("content formats drive only relevant questions, not every possible deliverable", () => {
  const answers = { contentPurpose: ["explain"], channels: ["blog"], videoDetails: ["short"], sourceMaterial: ["interviews"] };
  assert.deepEqual(planBrief("creation-contenus", false, answers).suggestion.items, ["article"]);
  const precise = planBrief("creation-contenus", true, answers, { items: ["short-video-script"], suggested: [] });
  assert.ok(filled(precise).includes("videoDetails"));
  assert.ok(keys(precise).includes("interview"));
  assert.ok(!keys(precise).includes("contentPurpose"));
  assert.ok(!keys(precise).includes("writingDetails"));
  assert.ok(!keys(precise).includes("visualTemplates"));
  const changed = planBrief("creation-contenus", true, answers, { items: ["carousel"], suggested: [] });
  assert.ok(!filled(changed).includes("videoDetails"));
  assert.ok(keys(changed).includes("visualTemplates"));
});

test("no duplicate question per branch and every written answer has examples in both languages", () => {
  for (const slug of ["strategie-editoriale", "communication-digitale", "creation-contenus"] as const) {
    for (const free of [true, false]) {
      const plan = planBrief(slug, free, { channels: ["other"], timeline: ["fixed"], finalDecisionMaker: ["team"] });
      for (const field of ["description", "projectName", "timeline", startingQuestions[slug].key]) {
        assert.ok(!keys(plan).includes(field), `${field} must stay in the single request`);
      }
      assert.equal(keys(plan).length, new Set(keys(plan)).size);
      assert.ok(keys(plan).includes("otherChannel") && !keys(plan).includes("startDate") && keys(plan).includes("projectLead"));
      for (const { field } of fields(plan)) {
        assert.ok(field.help.every(Boolean) && field.label.every(Boolean));
        if ("example" in field) assert.ok(field.example.every(Boolean));
      }
    }
  }
});

const signals = { goals: [], assets: [], usage: [], keep: [] };

test("a launch from scratch recommends the foundation, not production of every support", () => {
  assert.deepEqual(recommendIdentity({ ...signals, goals: [0], assets: [3], usage: [1] }), {
    direction: "identity", items: ["mark", "palette", "guide"],
  });
});

test("a redesign and an adaptation yield different deliverables", () => {
  assert.deepEqual(recommendIdentity({ ...signals, goals: [2], assets: [0] }).direction, "refresh");
  assert.deepEqual(recommendIdentity({ ...signals, goals: [3], assets: [0], usage: [1] }), {
    direction: "adapt", items: ["templates"],
  });
});

test("do not promise a redesigned logo if the visitor wants to retain it", () => {
  assert.deepEqual(recommendIdentity({ ...signals, goals: [2], assets: [0], keep: [0] }).items, []);
});

test("a narrow follow-up resolves ambiguity without defaulting to a new logo", () => {
  const ambiguous = { ...signals, goals: [1], assets: [0] };
  assert.deepEqual(recommendIdentity(ambiguous).items, []);
  assert.deepEqual(recommendIdentity({ ...ambiguous, clarification: 0 }).items, ["templates"]);
  assert.deepEqual(recommendIdentity({ ...ambiguous, clarification: 1 }).direction, "refresh");
  assert.deepEqual(recommendIdentity({ ...ambiguous, clarification: 2 }).items, []);
});

test("the precise path starts from requested deliverables", () => {
  assert.deepEqual(identityScopeForFocus("asset"), ["templates"]);
  assert.deepEqual(identityScopeForFocus("logo"), ["mark"]);
  assert.deepEqual(identityScopeForFocus("identity"), ["mark", "palette", "guide"]);
  assert.deepEqual(identityScopeForFocus(), []);
});

test("only explicit starting choices establish whether there is already a logo", () => {
  assert.deepEqual(identityLogoContext("create", "logo"), "no-logo");
  assert.deepEqual(identityLogoContext("create", "identity"), "no-logo");
  assert.deepEqual(identityLogoContext("refresh", "logo"), "known-logo");
  assert.deepEqual(identityLogoContext("refresh", "identity"), "open");
  assert.deepEqual(identityLogoContext("create", "asset"), "open");
  assert.deepEqual(identityLogoContext("refresh", "asset"), "open");
  assert.deepEqual(identityLogoContext("refresh"), "open");
});

test("starting over asks why instead of repeating the inventory or asking what to keep", () => {
  for (const focus of ["logo", "identity", "asset", undefined] as const) {
    assert.deepEqual(identityContextFields("restart", focus, [0, 1]), ["restartReason", "usage"]);
  }
  assert.deepEqual(identityContextFields("refresh", "logo", []), ["assets", "keepLogoDetails", "usage"]);
  assert.deepEqual(identityContextFields("refresh", "identity", [0]), ["assets", "usage", "existing"]);
  assert.deepEqual(identityContextFields("create", "logo", []), ["assets", "usage"]);
  assert.deepEqual(identityContextFields(undefined, undefined, [0]), ["assets", "usage", "existing"]);
});

test("Identity examples have their own credits and images, not additional portfolio pages", () => {
  const portfolioSources = new Set<string>(portfolioWork.map(project => project.source));
  const images = new Set<string>();
  for (const example of identityExamples) {
    assert.equal(portfolioSources.has(example.source), false);
    assert.match(example.source, /^https:\/\/www\.behance\.net\/gallery\/\d+\//);
    for (const image of [example.coverImage, example.detailImage]) {
      assert.ok(image.alt.fr && image.alt.en);
      assert.ok(existsSync(new URL("../public" + image.url, import.meta.url)), image.url);
      images.add(image.url);
    }
  }
  assert.equal(images.size, 8);
});
