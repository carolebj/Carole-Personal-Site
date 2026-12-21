import { MediaImage } from "../components/MediaImage";
import { useState } from "react";
import { BriefFrame } from "./BriefFrame";
import { useLang } from "../i18n/LanguageContext";
import { primaryAction, secondaryAction } from "../pages/ServiceCatalogue";
import { logoStyles } from "../clientBrief/logoStyles";
import { QuestionHelp } from "./OfferQuestion";
import { useDetail, useIdentityField } from "./ProjectDraft";
import { IdentityReferences, useLocalIdentityReferences } from "./VisualIdentityReferences";
import { deliverables, identityContextFields, identityPlan, type ProjectIntent, type ProjectFocus } from "./visualIdentityScope";

type Text = [string, string];
const galleries: [Text, [string, string][]][] = [
  [["Logotype", "Wordmark"], [["Google", logoStyles[0].image], ["Coca-Cola", "commons/c/ce/Coca-Cola_logo.svg"]]],
  [["Marque picturale", "Pictorial mark"], [["Apple", logoStyles[1].image], ["Shell", "en/e/e8/Shell_logo.svg"], ["Dropbox", "commons/7/78/Dropbox_Icon.svg"]]],
  [["Logo abstrait", "Abstract mark"], [["Nike", logoStyles[2].image], ["Spotify", "commons/8/84/Spotify_icon.svg"]]],
  [["Lettrine", "Lettermark"], [["IBM", "commons/5/51/IBM_logo.svg"], ["BBC", "commons/4/41/BBC_Logo_2021.svg"]]],
  [["Lettre unique", "Letterform"], [["Netflix", "commons/1/18/Netflix_2016_N_logo.svg"], ["Tesla", "commons/b/bb/Tesla_T_symbol.svg"]]],
  [["Monogramme", "Monogram"], [["Louis Vuitton", "commons/c/c3/Louis_Vuitton_Icon.svg"], ["Yankees", "commons/1/1a/NewYorkYankees_JerseyLogo.svg"]]],
  [["Mascotte", "Mascot"], [["KFC", "https://a.mktgcdn.com/p/keJnfTh-oEP9UXsR1fp26J4tzOgfpuhAyzdYr8E_dA4/500x500.png"], ["Monsieur Propre", "https://images.ctfassets.net/xk6to2owan57/7nxYEbw1dY00U3ftZZV1pM/3512849b9a43cb6e179df8c22ce5c966/MrC_ArmsCrossed.png?fm=webp&w=240"]]],
  [["Marque combinée", "Combination mark"], [["Amazon", logoStyles[7].image], ["Adidas", "commons/2/20/Adidas_Logo.svg"]]],
  [["Emblème", "Emblem"], [["Starbucks", logoStyles[8].image], ["Burger King", "commons/c/cc/Burger_King_2020.svg"]]],
];
const labels: Record<string, Text> = {
  audience: ["Qui voulez-vous toucher en priorité ?", "Who do you want to reach first?"],
  activity: ["Que propose votre activité ?", "What does your business offer?"],
  stage: ["À quel stade en est votre activité ?", "What stage is your business at?"],
  difference: ["Qu’est-ce qui vous distingue ?", "What sets you apart?"],
  vision: ["Où souhaitez-vous emmener votre marque ?", "Where do you want to take your brand?"],
  brand: ["Quel nom avez-vous en tête ?", "What name do you have in mind?"],
  naming: ["Quelles pistes pour le nom ?", "What ideas should guide the name?"],
  existing: ["Qu’aimeriez-vous conserver ?", "What would you like to keep?"],
  keepLogoDetails: ["Que garder du logo actuel ?", "What should stay from your current logo?"],
  restartReason: ["Pourquoi souhaitez-vous repartir de zéro ?", "Why do you want a fresh start?"],
  clarification: ["Votre logo doit-il changer ?", "Does your logo need to change?"],
  support: ["Quel support faut-il traiter en premier ?", "Which material should I work on first?"],
  attributes: ["Quelles qualités souhaitez-vous évoquer ?", "What qualities should the identity convey?"],
  assets: ["Quels éléments avez-vous déjà ?", "What do you already have?"],
  usage: ["Où utiliserez-vous l’identité ?", "Where will you use your identity?"],
  constraints: ["Quelles sont vos contraintes ?", "What constraints should I know about?"],
  success: ["À quoi reconnaîtrez-vous un bon résultat ?", "How will you recognise a good result?"],
};
const topics = [
  ["brand", ["Marque", "Brand"]],
  ["visual", ["Références visuelles", "Visual references"]],
  ["usage", ["Usages et livrables", "Applications and deliverables"]],
] as const;
const notes: Record<string, Text> = {
  audience: ["Je pourrai choisir des repères visuels que votre public reconnaîtra.", "I can choose visual cues your audience will recognise."],
  activity: ["Dites-moi ce que vous proposez pour que je puisse choisir des références pertinentes.", "Tell me what you offer so I can choose relevant references."],
  stage: ["Cela m’aide à distinguer ce qu’il faut créer de ce qui mérite d’évoluer.", "This helps me decide what to create and what to evolve."],
  difference: ["Donnez-moi un exemple concret de ce qui vous distingue.", "Give me a concrete example of what makes you different."],
  vision: ["Cela m’aidera à concevoir une identité qui puisse évoluer avec vous.", "This helps me design an identity that can grow with you."],
  brand: ["Je pourrai voir comment le nom sonne et s’inscrit dans un logo.", "I can see how the name sounds and sits in a logo."],
  naming: ["Notez les idées à explorer et les mots à éviter. Je m’en servirai pour orienter la recherche.", "List ideas to explore and words to avoid. I’ll use them to guide the search."],
  existing: ["Je partirai de ces éléments plutôt que de les refaire.", "I’ll build on these elements rather than replacing them."],
  keepLogoDetails: ["Je saurai quels repères faire évoluer sans les perdre.", "This tells me which recognisable elements to build on."],
  restartReason: ["Cela m’aide à comprendre ce qui doit changer, sans prendre l’ancien design comme modèle.", "This helps me understand what needs to change without using the old design as a template."],
  clarification: ["Votre réponse me permet de distinguer une adaptation d’une refonte.", "Your answer helps me distinguish an adaptation from a redesign."],
  support: ["Je pourrai adapter la proposition au format et au contenu attendus.", "I can tailor the proposal to the format and content you need."],
  attributes: ["Ces qualités me guideront dans le choix des formes, des couleurs et des typographies.", "These qualities will guide my choices of shapes, colours and type."],
  assets: ["Je pourrai repérer ce qui peut être réutilisé.", "I’ll know what can be reused."],
  usage: ["Je ne concevrai pas l’identité de la même façon pour une étiquette ou une enseigne.", "I’ll design differently for a small label than for a shop sign."],
  constraints: ["Indiquez les délais, validations ou contraintes techniques pour que je puisse organiser le travail.", "Share deadlines, approvals or technical limits so I can plan the work."],
  success: ["Donnez-moi un signe concret de réussite pour que nous puissions l’évaluer ensemble.", "Give me a concrete sign of success so we can assess it together."],
};
const essentials: Record<string, string[]> = {
  context: ["assets", "restartReason", "usage"],
  detail: ["activity", "audience"], brand: ["attributes"], usage: ["support"],
};
const choices: Record<string, Text[]> = {
  stage: [["Idée en cours", "Exploring an idea"], ["Lancement", "Launching"], ["Activité établie", "Established business"], ["Repositionnement", "Repositioning"]],
  usage: [["Réseaux sociaux", "Social media"], ["Site web", "Website"], ["Imprimés", "Print"], ["Emballage", "Packaging"], ["Enseigne", "Signage"]],
  existing: [["Le logo", "The logo"], ["La charte", "The guidelines"], ["Les couleurs ou les polices", "Colours or fonts"]],
  keepLogoDetails: [["Le symbole", "The symbol"], ["La typographie", "The lettering"], ["Les couleurs", "The colours"]],
  restartReason: [["Mon offre ou mon public a changé", "My offer or audience has changed"], ["Le design ne me représente plus", "The design no longer reflects my brand"], ["Il ne fonctionne pas sur mes supports", "It doesn’t work on my materials"]],
  clarification: [["Non, utilisez le logo actuel", "No, use the current logo"], ["Oui, je veux le faire évoluer", "Yes, I want to update it"], ["Je préfère en discuter", "I’d rather discuss it"]],
  attributes: [["Chaleureuse", "Warm"], ["Sobre", "Understated"], ["Audacieuse", "Bold"], ["Accessible", "Approachable"], ["Élégante", "Refined"]],
  assets: [["Logo", "Logo"], ["Charte graphique", "Brand guidelines"], ["Couleurs ou polices", "Colours or fonts"], ["Aucun élément", "Nothing yet"]],
  constraints: [["Échéance fixe", "Fixed deadline"], ["Budget fixé", "Fixed budget"], ["Validation à plusieurs", "Multiple approvers"], ["Aucune contrainte connue", "No known constraint"]],
  success: [["Reconnaissable au premier coup d’œil", "Recognisable at a glance"], ["Lisible en petit format", "Legible at small sizes"], ["Facile à décliner", "Easy to adapt"], ["Cohérente sur mes supports", "Consistent across my materials"]],
};
const examples: Record<string, Text> = {
  audience: ["Ex. Des personnes à Cotonou qui cherchent des cadeaux faits main.", "E.g. People in Cotonou looking for handmade gifts."],
  activity: ["Ex. Nous fabriquons de petites séries de tasses et de bols.", "E.g. We make small batches of cups and bowls."],
  difference: ["Ex. Chaque pièce est tournée et émaillée à la main.", "E.g. Every piece is thrown and glazed by hand."],
  vision: ["Ex. Dans deux ans, j’aimerais vendre aussi chez des revendeurs.", "E.g. In two years I’d like to sell through retailers too."],
  brand: ["Ex. Atelier Orée ou Aube.", "E.g. Orée Studio or Aube."],
  naming: ["Ex. Évoquer la matière, sans utiliser le mot « poterie ».", "E.g. Suggest the material without using the word ‘pottery’."],
  existing: ["Ex. Garder le symbole, mais améliorer la lisibilité du nom.", "E.g. Keep the symbol but make the name more legible."],
  keepLogoDetails: ["Ex. Le contour du symbole, mais pas ses détails.", "E.g. Keep the outline of the symbol, but not its details."],
  restartReason: ["Ex. Mon logo évoque surtout mon ancienne activité.", "E.g. My logo mostly reflects my previous business."],
  support: ["Ex. Des étiquettes rondes de 4 cm pour mes pots.", "E.g. Round 4 cm labels for my jars."],
  assets: ["Ex. Des motifs imprimés sur les emballages, mais pas de fichiers sources.", "E.g. Printed patterns on packaging, but no editable files."],
  stage: ["Ex. Nous relançons une ancienne activité sous un nouveau nom.", "E.g. We’re relaunching a previous business under a new name."],
  attributes: ["Ex. Artisanal, sans évoquer le rustique.", "E.g. Handmade, without feeling rustic."],
  usage: ["Ex. Sur des tampons de deux centimètres.", "E.g. On two-centimetre stamps."],
  constraints: ["Ex. Les emballages partent en impression le 12 juin.", "E.g. Packaging goes to print on 12 June."],
  success: ["Ex. Le signe doit être lisible en monochrome sur une petite étiquette.", "E.g. The mark stays legible in one colour on a small label."],
};
const intentLabels: Record<ProjectIntent, Text> = {
  create: ["Créer pour la première fois", "Create for the first time"],
  refresh: ["Faire évoluer l’existant", "Update something I already have"],
  restart: ["Repartir de zéro", "Start over"],
};
const focusLabels: Record<ProjectFocus, Text> = {
  logo: ["Un logo", "A logo"],
  identity: ["Une identité complète", "A full identity"],
  asset: ["Un support précis", "A specific material"],
};

export default function IdentityBrief({ step, onStep }: { step: string; onStep: (step: string) => void }) {
  const { lang } = useLang();
  const t = (s: readonly [string, string]) => s[lang === "en" ? 1 : 0];
  const tw = (fr: string, en: string) => t([fr, en]);
  const { mode = "guided", answers: shared } = useDetail("identite-visuelle");
  const [projectIntent, setProjectIntent] = useIdentityField("intent");
  const [projectFocuses, setProjectFocuses] = useIdentityField("focuses");
  const [nameConfirmed, confirmName] = useIdentityField("confirmed");
  const [manualScope, setManualScope] = useIdentityField("scope");
  const [answers, setAnswers] = useIdentityField("text");
  const [picks, setPicks] = useIdentityField("picks");
  const [logos, setLogos] = useIdentityField("logos");
  const [colors, setColors] = useIdentityField("colors");
  const [palettePreview, showPalette] = useState(false);
  const references = useLocalIdentityReferences();
  const { free, projectFocus, logoContext, assetField, selectedAssets, scopeMode, retained,
    canClarify, recommendation, signature, manual, scope } = identityPlan(shared, mode, {
      picks, intent: projectIntent, focuses: projectFocuses, scope: manualScope,
    });
  const mark = scope.includes("mark"), paletteInScope = scope.includes("palette"), templates = scope.includes("templates");
  const brand = mark || paletteInScope || scope.includes("guide");
  const steps = [
    { id: "start", title: tw("Point de départ", "Starting point"), fields: [] },
    { id: "context", title: tw("Vos repères", "Your starting materials"), fields: identityContextFields(free ? projectIntent : undefined, free ? projectFocus : undefined, selectedAssets) },
    ...(canClarify ? [{ id: "clarify", title: tw("Une précision", "One detail"), fields: ["clarification"] }] : []),
    { id: "scope", title: free ? tw("Votre périmètre", "Your scope") : tw("Ma recommandation", "My recommendation"), fields: [] },
    ...(!free || brand ? [{ id: "detail", title: tw("Votre activité", "Your business"), fields: ["stage", "activity", "audience", ...(brand ? ["difference"] : [])] }] : []),
    ...(brand ? [{ id: "brand", title: t(topics[0][1]), fields: [...(mark && nameConfirmed === false ? ["naming"] : []), "attributes"] }] : []),
    { id: "visual", title: t(topics[1][1]), fields: [] },
    { id: "usage", title: tw("Mise en œuvre", "Practical details"), fields: [...(templates ? ["support"] : []), "constraints", "success"] },
  ];
  const index = steps.findIndex(s => s.id === step);
  const answerKey = (key: string) => key === "assets" ? assetField : key;
  const picked = (key: string) => key === "existing" ? retained : picks[answerKey(key)] ?? [];
  const fieldLabel = (key: string) => key === "assets" && logoContext === "known-logo"
    ? tw("Qu’avez-vous déjà, en plus du logo ?", "What do you already have besides the logo?")
    : t(labels[key]);
  const choiceLabel = (key: string, index: number, fallback: Text) => key === "assets" && index === 3 && logoContext === "known-logo"
    ? tw("Aucun autre élément", "Nothing else")
    : t(fallback);
  const hasAnswer = (key: string) => choices[key]
    ? Boolean(picked(key).some(i => i < choices[key].length || answers[answerKey(key)]?.trim()))
    : Boolean(answers[key]?.trim());
  const question = (key: string) => {
    const label = fieldLabel(key), cut = label.lastIndexOf(" ", label.endsWith(" ?") ? label.length - 3 : label.length);
    return <div className="font-medium">{label.slice(0, cut)}{" "}
      <span className="whitespace-nowrap"><span>{label.slice(cut + 1)}</span><QuestionHelp label={`${tw("Aide", "Help")}: ${label}`} text={t(notes[key])} /></span>
    </div>;
  };
  const field = (key: string) => <div key={key}>{question(key)}
    {key === "assets" && logoContext === "no-logo" && <p className="mt-1 text-sm text-text-secondary">{tw("Vous créez votre premier logo. Indiquez les autres éléments que vous avez déjà.", "You’re creating your first logo. Tell me what other brand materials you already have.")}</p>}
    {key === "attributes" && <p className="mt-1 text-sm text-text-secondary">{tw("Choisissez jusqu’à trois qualités.", "Choose up to three qualities.")}</p>}
    {choices[key] ? <div role={["stage", "clarification"].includes(key) ? "radiogroup" : "group"} aria-label={fieldLabel(key)} className="mt-2 flex flex-wrap gap-2">{[...choices[key], ...(key === "existing" || key === "clarification" ? [] : [["Autre / à préciser", "Other / to discuss"] as Text])].map((option, i) =>
      (key === "assets" && i === 0 && logoContext !== "open") || (key === "existing" && !selectedAssets.includes(i)) ? null :
      <label key={i} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-accent px-3 text-sm has-[:checked]:bg-surface-accent-muted">
        <input name={`journey-${key}`} type={["stage", "clarification"].includes(key) ? "radio" : "checkbox"} checked={picked(key).includes(i)}
          disabled={key === "attributes" && picked(key).length >= 3 && !picked(key).includes(i)} onChange={() => setPicks(prev => {
          const storage = answerKey(key);
          const list = prev[storage] ?? [];
          if (key === "stage" || key === "clarification") return { ...prev, [storage]: [i] };
          if (list.includes(i)) return { ...prev, [storage]: list.filter(x => x !== i) };
          if (key === "attributes" && list.length >= 3) return prev;
          if (key === "assets" || key === "constraints") return { ...prev, [storage]: i === 3 ? [i] : [...list.filter(x => x !== 3), i] };
          return { ...prev, [storage]: [...list, i] };
        })} />{choiceLabel(key, i, option)}
      </label>)}</div> : null}
    {(!choices[key] || picked(key).includes(choices[key].length)) &&
    <textarea id={`journey-${key}`} aria-label={fieldLabel(key)} placeholder={t(examples[key])} rows={3} maxLength={3000} className="mt-2 block w-full rounded-xl border border-border-accent bg-transparent p-3 font-normal"
      value={answers[answerKey(key)] ?? ""} onChange={e => setAnswers({ ...answers, [answerKey(key)]: e.target.value })} />}

  </div>;
  const menuButton = (active: boolean) => active ? primaryAction : secondaryAction;

  const pickedColors = colors.filter(Boolean);
  const palette = <span className="flex h-9 overflow-hidden rounded-lg border border-border-accent" aria-label={pickedColors.join(", ")} role="img">
    {pickedColors.map((c, i) => <span key={i} className="flex-1" style={{ backgroundColor: c }} />)}
  </span>;
  const progress = steps.map(s => {
    const required = s.fields.filter(k => essentials[s.id]?.includes(k)).map(hasAnswer);

    if (s.id === "start" && free) required.push(Boolean(projectIntent), Boolean(projectFocus));
    return { id: s.id, title: s.title, required, retained: s.id === "scope" ? scope.length : undefined };
  });
  // Build the submission and the review from the same visible answers.
  const fieldValue = (k: string) => [
    ...picked(k).map(i => choiceLabel(k, i, choices[k]?.[i] ?? ["Autre / à préciser", "Other / to discuss"])),
    ...((!choices[k] || picked(k).includes(choices[k].length)) && answers[answerKey(k)]?.trim() ? [answers[answerKey(k)]] : []),
  ].join(" · ");
  const chosenDeliverables = deliverables.filter(([id]) => scope.includes(id)).map(([, fr, en]) => tw(fr, en)).join(" · ") || tw("À préciser ensemble", "To discuss together");
  const briefFields: [string, string][] = steps.flatMap(s => s.fields.filter(hasAnswer)
    .map(k => [fieldLabel(k), fieldValue(k)] as [string, string]));
  if (free && projectIntent) briefFields.push([tw("Point de départ", "Starting point"),
    [t(intentLabels[projectIntent]), projectFocus && t(focusLabels[projectFocus])].filter(Boolean).join(" · ")]);
  briefFields.push([tw("Livrables retenus", "Selected deliverables"), chosenDeliverables]);
  if (mark && nameConfirmed !== undefined) briefFields.push([tw("Nom définitif", "Final name"), nameConfirmed ? tw("Oui", "Yes") : tw("Non", "No")]);
  if (mark && logos.length) briefFields.push([tw("Styles de logo", "Logo styles"), logos.map(i => t(galleries[i][0])).join(", ")]);
  if (paletteInScope && pickedColors.length) briefFields.push([tw("Palette", "Colours"), pickedColors.join(" · ")]);

  return <BriefFrame briefFields={briefFields} slug="identite-visuelle" step={step} onStep={onStep} steps={progress}
    summary={move => <>
      {steps.map(s => { const filled = s.fields.filter(hasAnswer); return filled.length > 0 && <div key={s.id} className="border-b border-border-accent pb-3">
        <h2 className="font-serif text-2xl">{s.title}</h2><dl className="mt-2">{filled.map(k => <div key={k} className="mb-2"><dt className="font-medium">{fieldLabel(k)}</dt><dd className="whitespace-pre-wrap break-words text-text-secondary">{fieldValue(k)}</dd></div>)}</dl>
        <button className="min-h-11 text-text-accent underline" onClick={() => move(s.id)}>{tw("Modifier cette étape", "Edit this step")}</button>
      </div>; })}
      <div className="space-y-2">
        <h2 className="font-serif text-2xl">{tw("Livrables retenus", "Selected deliverables")}</h2>
        {free && projectIntent && <p className="text-sm text-text-secondary">{t(intentLabels[projectIntent])}{projectFocus && ` · ${t(focusLabels[projectFocus])}`}</p>}
        <p>{chosenDeliverables}</p>
        <button className="min-h-11 text-text-accent underline" onClick={() => move("scope")}>{tw("Modifier les livrables", "Edit deliverables")}</button>
      </div>
      {mark && nameConfirmed !== undefined && <p>{tw("Nom définitif : ", "Final name: ")}{nameConfirmed ? tw("Oui", "Yes") : tw("Non", "No")}</p>}
      {mark && logos.length > 0 && <p>{tw("Styles :", "Styles:")} {logos.map(i => t(galleries[i][0])).join(", ")}</p>}
      {paletteInScope && pickedColors.length > 0 && <div className="space-y-2"><p>{tw("Palette :", "Palette:")} {pickedColors.join(" · ")}</p>{palette}</div>}
      <IdentityReferences model={references} tw={tw} readOnly />
    </>}>
    {step === "start" && <>
      {free && <fieldset><legend className="mb-2 font-medium">{tw("De quoi partez-vous ?", "Where are you starting from?")}</legend><div className="flex flex-wrap gap-2">
        {(Object.keys(intentLabels) as ProjectIntent[]).map(id => <label key={id} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-accent px-3 text-sm has-[:checked]:bg-surface-accent-muted">
          <input type="radio" name="journey-project-intent" checked={projectIntent === id} onChange={() => setProjectIntent(id)}/>{t(intentLabels[id])}</label>)}
      </div></fieldset>}


      {free && projectIntent && <fieldset>
        <legend className="mb-1 font-medium">{projectIntent === "create" ? tw("Que souhaitez-vous créer ?", "What would you like to create?") : projectIntent === "refresh" ? tw("Que souhaitez-vous faire évoluer ?", "What would you like to update?") : tw("Que souhaitez-vous refaire de zéro ?", "What would you like to redesign from scratch?")}</legend>
        {projectIntent === "restart" && <p className="mb-2 text-sm text-text-secondary">{tw("Vous avez déjà quelque chose, mais vous ne souhaitez pas le reprendre dans le nouveau design.", "You already have a design, but don’t want to carry it over into the new one.")}</p>}
        <p className="mb-2 text-sm text-text-secondary">{tw("L’identité complète inclut le logo, les couleurs et les typographies. Vous pourrez ajuster les livrables ensuite.", "A full identity includes the logo, colours and typefaces. You can adjust the deliverables later.")}</p>
        <div className="flex flex-wrap gap-2">{(Object.keys(focusLabels) as ProjectFocus[]).map(id => <label key={id} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-accent px-3 text-sm has-[:checked]:bg-surface-accent-muted">
          <input type="radio" name="journey-project-focus" checked={projectFocus === id} onChange={() => setProjectFocuses(old => ({ ...old, [projectIntent]: id }))}/>{t(focusLabels[id])}</label>)}</div>
      </fieldset>}
    </>}
    {step === "scope" && <>
      <p className="rounded-xl bg-surface-accent-muted p-4 text-sm">{free ? projectFocus ? tw("Je pars de vos choix. Vous pouvez préciser ici ce que vous souhaitez garder dans le projet.", "I’m starting from your choices. You can adjust what you want to keep in scope.") : tw("Vous pouvez choisir des livrables ici ou préciser votre projet avec moi plus tard.", "You can choose deliverables here or work out the scope with me later.")
        : recommendation.direction === "identity" ? tw("Vous lancez votre marque sans identité existante. Je vous propose de construire une base cohérente pour que vos premiers supports soient reconnaissables.", "You’re launching without an existing identity. I suggest building a consistent foundation so your first materials are recognisable.")
        : recommendation.direction === "refresh" ? tw("Vous avez déjà un logo et souhaitez le faire évoluer. Je vous propose de partir de l’existant pour moderniser votre image sans perdre vos repères.", "You already have a logo and want to update it. I suggest building on what you already have so the brand stays familiar.")
        : recommendation.direction === "adapt" ? tw("Vous avez déjà des repères visuels. Je vous propose de les décliner sur vos supports sans refaire votre logo.", "You already have visual elements. I suggest adapting them to your materials without redesigning the logo.")
        : tw("Je n’ai pas encore assez d’éléments pour recommander des livrables. Vous pouvez en choisir ou continuer pour me décrire votre besoin.", "I don’t have enough information to recommend deliverables yet. You can select some or continue to tell me what you need.")}</p>
      {manual && manual.signature !== signature && <p role="status" className="text-sm text-text-accent">{tw("La proposition a évolué. J’ai conservé vos choix.", "The suggestion has changed. I’ve kept your choices.")}</p>}
      <fieldset><legend className="mb-2 font-medium">{tw("Quels livrables souhaitez-vous retenir ?", "Which deliverables would you like to keep?")}</legend>
        <div className="flex flex-wrap gap-2">{deliverables.map(([id, fr, en]) => <label key={id} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-accent px-3 text-sm has-[:checked]:bg-surface-accent-muted">
          <input type="checkbox" checked={scope.includes(id)} onChange={() => setManualScope(old => ({ ...old, [scopeMode]: { items: scope.includes(id) ? scope.filter(v => v !== id) : [...scope, id], signature: manual?.signature ?? signature } }))}/>{tw(fr, en)}
        </label>)}</div>
      </fieldset>
      {manual && <button type="button" className="min-h-11 text-sm text-text-accent underline" onClick={() => setManualScope(old => ({ ...old, [scopeMode]: undefined }))}>{free ? tw("Reprendre mes choix de départ", "Restore my starting choices") : tw("Reprendre la proposition", "Restore the suggestion")}</button>}
    </>}
    {step === "brand" && mark && <fieldset><legend className="mb-2 font-medium">{tw("Le nom est-il définitif ?", "Is the name final?")}</legend><div className="flex gap-2">
      <button className={menuButton(nameConfirmed === true)} aria-pressed={nameConfirmed === true} onClick={() => confirmName(true)}>{tw("Oui", "Yes")}</button>
      <button className={menuButton(nameConfirmed === false)} aria-pressed={nameConfirmed === false} onClick={() => confirmName(false)}>{tw("Pas encore", "Not yet")}</button>
    </div></fieldset>}
    {step === "visual" && <>
      {mark && <fieldset><legend className="font-medium">{tw("Quels signes vous parlent ?", "Which marks speak to you?")}</legend>
        <p className="mb-3 text-sm text-text-secondary">{tw("Deux familles au maximum.", "Choose up to two families.")}</p>
        <div className="grid gap-3 sm:grid-cols-2">{galleries.map(([title, marks], i) => <label key={i} className="min-w-0 cursor-pointer rounded-xl border border-border-accent p-3 has-[:checked]:bg-surface-accent-muted">
          <span className="flex justify-around gap-2 rounded-lg bg-surface-page p-2">{marks.map(([brand, src]) => <span key={brand} className="grid min-w-0 flex-1 place-items-center gap-1 text-center">
            <span className="grid h-14 w-full place-items-center rounded-md bg-white p-2"><MediaImage alt="" referrerPolicy="no-referrer" loading="lazy" className="h-10 w-full max-w-20 object-contain" src={src.startsWith("https:") ? src : `https://upload.wikimedia.org/wikipedia/${src}`} /></span>
            <span className="break-words text-xs text-text-secondary">{brand}</span></span>)}</span>
          <span className="mt-3 flex items-center gap-2 font-medium"><input type="checkbox" checked={logos.includes(i)}
            disabled={logos.length >= 2 && !logos.includes(i)} onChange={() => setLogos(old => old.includes(i) ? old.filter(x => x !== i) : [...old, i])} />{t(title)}</span>
        </label>)}</div>
      </fieldset>}
      {paletteInScope && <fieldset><legend className="mb-2 font-medium">{tw("Couleurs envisagées", "Preferred colours")}</legend>
        <div className="flex flex-wrap items-start gap-3">{colors.map((color, i) => <div key={i} className="relative grid justify-items-center gap-1">
          <label className="relative block size-14 rounded-lg border border-border-accent focus-within:outline-2" style={color ? { backgroundColor: color } : { background: "repeating-conic-gradient(#ddd3d8 0% 25%, white 0% 50%) 0 0 / 14px 14px" }}>
            <input type="color" className="absolute inset-0 size-full cursor-pointer opacity-0" aria-label={`${tw("Couleur", "Colour")} ${i + 1}`} value={color || "#854d63"} onChange={e => setColors(old => old.map((c, j) => i === j ? e.target.value : c))} />
          </label>
          {color && <span className="text-xs">{color.toUpperCase()}</span>}
          {(color || colors.length > 1) && <button type="button" className="absolute -end-1 -top-1 grid size-7 place-items-center rounded-full border border-border-accent bg-surface-panel" aria-label={`${tw("Retirer la couleur", "Remove colour")} ${i + 1}`} onClick={() => setColors(old => old.length === 1 ? [""] : old.filter((_, j) => i !== j))}>×</button>}
        </div>)}
          {colors.length < 5 && colors.every(Boolean) && <button type="button" aria-label={tw("Ajouter une couleur", "Add a colour")} className="size-14 rounded-lg border border-border-accent text-xl" onClick={() => setColors(old => [...old, ""])}>+</button>}
        </div>
        {pickedColors.length > 0 && <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" role="switch" checked={palettePreview} onChange={e => showPalette(e.target.checked)} />{tw("Voir la palette", "Preview palette")}</label>}
        {palettePreview && pickedColors.length > 0 && palette}
      </fieldset>}
      <IdentityReferences model={references} tw={tw} />
    </>}
    {steps[index]?.fields.map(field)}
  </BriefFrame>;
}
