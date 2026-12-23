import { ArrowLeftIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "../routing/LocalizedLink";
import { publicPath } from "../routing/publicPath";
import { useNavigate } from "react-router";
import { PAGE_MAIN } from "../components/layout/publicPage";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { useLang } from "../i18n/LanguageContext";
import { primaryAction, secondaryAction } from "../pages/ServiceCatalogue";
import { useSeoOverride } from "../seo/SeoOverrideContext";
import { usePublicOffers } from "../usePublicOffers";
import { newAttempt, type AnswerPair, type QuoteInput } from "./quoteRequest";
import { QuoteReceipt } from "./QuoteReceipt";
import { referenceHasContent } from "./VisualIdentityReferences";
import { OfferQuestion } from "./OfferQuestion";
import { answered, describeAnswer, isOffer } from "./offerModel";
import { contactName, description, name, startDate, startingQuestions, timeline } from "./offerQuestions";
import { orientationSummary } from "./orientationRules";
import { useDetail, useProject, type RequestSlug } from "./ProjectDraft";

type Step = { id: string; title: string; required: boolean[]; retained?: number };
type Props = {
  slug: RequestSlug;
  step: string;
  onStep: (id: string) => void;
  steps?: Step[];
  children?: ReactNode;
  briefFields?: AnswerPair[];
  summary?: (edit: (id: string) => void) => ReactNode;
  briefKind?: "default" | "diagnostic";
};

const inputClass = "mt-2 block w-full rounded-xl border border-border-accent bg-transparent p-3 font-normal aria-[invalid=true]:border-rose-700";
const textAction = "inline-flex min-h-12 items-center text-sm font-medium text-text-accent underline underline-offset-4";

export function BriefFrame({ slug, step: requestedStep, onStep, steps = [], children, summary, briefFields = [], briefKind = "default" }: Props) {
  const { lang } = useLang();
  const en = lang === "en";
  const tw = (fr: string, english: string) => en ? english : fr;
  const navigate = useNavigate();
  const services = usePublicOffers();
  const { project, setProject, identity, attempt, receipt, setReceipt, sending, setSending } = useProject();
  const [failure, setFailure] = useState("");
  const { essentials, orientation, contact } = project;
  const { answers, included, mode = "guided", update } = useDetail(slug);
  const step = receipt ? "receipt" : ["request", "contact", "review"].includes(requestedStep)
    || steps.some(s => s.id === requestedStep) ? requestedStep : "request";
  const [expanded, setExpanded] = useState(false);
  const [validate, setValidate] = useState(false);
  const [editStart, setEditStart] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  const service = services.find(item => item.slug === slug)?.name ?? tw("Service à préciser", "Service to discuss");
  const meta = useMemo(() => ({
    title: (en ? "Quote: " : "Devis : ") + service + " | Carole Tonoukouen",
    robots: "noindex, nofollow",
  }), [service, en]);
  useSeoOverride(meta);

  const guide = orientationSummary(orientation, slug, en);
  const start = isOffer(slug) ? startingQuestions[slug] : undefined;
  const hasStart = start && answered(start, answers[start.key]);
  const fields = [description, timeline, ...(essentials.timeline?.[0] === "fixed" ? [startDate] : []), name];
  const requestChecks = fields.filter(field => !field.optional).map(field => answered(field, essentials[field.key]));
  const validEmail = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(contact.email.trim());
  const contactChecks = [answered(contactName, essentials.contactName), validEmail];
  const core: Step = { id: "request", title: tw("Votre projet", "Your project"), required: requestChecks };
  const coordinates: Step = { id: "contact", title: tw("Vos coordonnées", "Contact details"), required: contactChecks };
  const review: Step = { id: "review", title: tw("Votre demande", "Review your request"), required: [] };
  const path = [core, ...steps, coordinates, review];
  const index = path.findIndex(s => s.id === step);
  const active = path[index] ?? core;
  const brief = steps.some(s => s.id === step);
  const updateCommon = (key: string, values: string[]) =>
    setProject(old => ({ ...old, essentials: { ...old.essentials, [key]: values } }));
  const updateContact = (values: Partial<typeof contact>) =>
    setProject(old => ({ ...old, contact: { ...old.contact, ...values } }));
  // Opening or removing a lazy brief remounts this frame. Focus the mounted
  // heading, not the disappearing button or the old frame's detached ref.
  const focus = () => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start", behavior: "instant" });
  };
  useLayoutEffect(() => {
    if (step !== "request") focus();
  }, [step]);
  // Creative answers stay optional, even after opening a detailed brief.
  // Forward jumps and review edits still validate the same short request.
  const move = (id: string) => {
    if (sending) return;
    setFailure("");
    const target = path.findIndex(s => s.id === id);
    const diagnosticStep = briefKind === "diagnostic" && target > 0 && !["contact", "review"].includes(path[target]?.id);
    const missing = diagnosticStep ? undefined
      : [core, coordinates].find(s => path.indexOf(s) < target && s.required.includes(false));
    setValidate(Boolean(missing));
    setExpanded(false);
    const next = missing?.id ?? id;
    onStep(next);
    if (next === step || next === "request") requestAnimationFrame(focus);
  };
  const openBrief = () => {
    if (requestChecks.includes(false)) {
      setValidate(true);
      focus();
      return;
    }
    update({ included: true, mode });
    onStep("start");
    setValidate(false);
  };
  const invalid = validate && active.required.includes(false) && !brief;
  const toggleService = (next: string) => {
    if (!isOffer(next) && next !== "orientation") return;
    navigate(publicPath(`/services/${next}/devis`, lang));
  };
  const statement = [guide, start && hasStart ? describeAnswer(start, answers[start.key], en) : ""].filter(Boolean).join(" · ");
  const submit = async () => {
    if (sending || receipt) return;
    if (requestChecks.includes(false) || contactChecks.includes(false)) return move("review");
    const context: AnswerPair[] = statement ? [[tw("Point de départ", "Starting point"), statement]] : [];
    const input: QuoteInput = {
      locale: en ? "en" : "fr", slug, name: essentials.contactName![0].trim(),
      email: contact.email.trim(), phone: contact.phone.trim(), copy: contact.copy,
      project: {
        description: essentials.description![0].trim(), projectName: essentials.projectName?.[0]?.trim() ?? "",
        timeline: essentials.timeline![0], ...(essentials.timeline![0] === "fixed" ? { startDate: essentials.startDate![0].trim() } : {}),
      },
      context, brief: included && isOffer(slug) ? { mode, fields: briefFields,
        references: slug === "identite-visuelle" ? identity.references.filter(referenceHasContent) : [],
      } : null,
    };
    setSending(true);
    setFailure("");
    try {
      if (attempt.current?.signature !== JSON.stringify(input)) attempt.current = newAttempt(input);
      const request = attempt.current;
      const saved = await request.send();
      if (attempt.current === request) setReceipt(saved);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : "unavailable");
    } finally {
      setSending(false);
    }
  };

  return <div className={`${PAGE_MAIN} max-sm:px-[16px]`}>
    <div className="mx-auto max-w-[1120px]">
      <Link to={isOffer(slug) ? `/services/${slug}` : "/services"} className="inline-flex min-h-12 items-center gap-2 text-sm text-text-secondary hover:text-text-accent">
        <ArrowLeftIcon className="size-4" />{isOffer(slug) ? service : tw("Tous les services", "All services")}
      </Link>
      <div className="mt-3 grid items-start gap-5 md:mt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)] md:gap-12">
        <aside className="min-w-0 md:sticky md:top-24 md:max-h-[calc(100dvh-7rem)] md:overflow-y-auto md:px-1">
          <h1 className="font-serif text-[clamp(2.1rem,7vw,3.3rem)] leading-none tracking-tight md:text-[clamp(2.15rem,4.8vw,4.7rem)]">
            {tw("Demande", "Request")} <em className="text-text-accent md:block">{tw("de devis.", "a quote.")}</em>
          </h1>
          {!receipt && <nav className="mt-4 md:mt-7" aria-label={tw("Étapes de la demande", "Request progress")}>
            <button type="button" aria-expanded={expanded} aria-controls="request-progress" onClick={() => setExpanded(!expanded)}
              className="flex min-h-12 w-full items-center justify-between border-y border-border-accent text-start text-sm font-medium md:hidden">
              {active.title}
              <ChevronDownIcon className={`size-4 ${expanded ? "rotate-180" : ""}`} />
            </button>
            <ol id="request-progress" className={`${expanded ? "block" : "hidden"} ms-2 border-s border-border-accent md:block`}>
              {path.map(s => <li key={s.id} className="relative">
                <button type="button" aria-current={step === s.id ? "step" : undefined} onClick={() => move(s.id)}
                  className="flex min-h-12 w-full items-center gap-3 ps-4 pe-2 text-start text-sm text-text-secondary hover:text-text-accent aria-current:font-semibold aria-current:text-text-accent">
                  <span aria-hidden="true" className={`absolute -start-[5px] size-[9px] rounded-full border border-border-accent ${step === s.id ? "bg-text-accent" : "bg-surface-page"}`} />
                  <span className="min-w-0 flex-1">{s.title}</span>
                  <span className="text-xs tabular-nums">{s.retained !== undefined ? tw(`${s.retained} choix`, `${s.retained} selected`)
                    : s.required.length > 0 ? `${s.required.filter(Boolean).length} / ${s.required.length}` : ""}</span>
                </button>
              </li>)}
            </ol>
          </nav>}
        </aside>
        <section className="min-w-0 rounded-3xl border border-border-accent bg-surface-panel p-[16px] sm:p-8">
          <h2 ref={heading} tabIndex={-1} className="scroll-mt-48 md:scroll-mt-28 text-balance font-serif text-4xl leading-none tracking-tight outline-none lg:text-5xl">
            {receipt ? tw("Demande enregistrée", "Request received") : active.title}
          </h2>
          {invalid && <p role="alert" className="mt-4 text-sm text-rose-700 dark:text-rose-300">
            {tw("Vérifiez les champs indiqués avant de continuer.", "Check the highlighted fields to continue.")}
          </p>}
          <div className="mt-6 space-y-5">
            {step === "request" && <>
              <p className="text-pretty leading-relaxed text-text-secondary">
                {tw("Quelques mots sur votre projet et le délai souhaité suffisent pour commencer. Vous pourrez ajouter des précisions avant l’envoi.",
                  "Start with a short description and your preferred timing. You can add more detail before sending.")}
              </p>
              <div data-sound-dropdown="service">
                <label htmlFor="request-service" className="block font-medium">{tw("Service envisagé", "Service")}</label>
                <Select value={slug} onValueChange={toggleService}>
                  <SelectTrigger id="request-service" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl bg-surface-panel text-text-primary" collisionPadding={12}>
                    <SelectItem value="orientation">{tw("À préciser ensemble", "Let’s decide together")}</SelectItem>
                    {services.map(item => <SelectItem key={item.slug} value={item.slug}>{item.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {statement && <div className="rounded-xl bg-surface-accent-muted px-4 pt-4">
                <p className="text-sm font-medium text-text-accent">{tw("Votre point de départ", "Your starting point")}</p>
                <p className="mt-1 text-pretty">{statement}</p>
                <div className="flex flex-wrap gap-x-4">
                  {guide && <Link className={textAction} to="/services/orientation">{tw("Revoir l’orientation", "Review guidance")}</Link>}
                  {hasStart && <button className={textAction} onClick={() => setEditStart(!editStart)}>
                    {editStart ? tw("Conserver ce choix", "Keep this choice") : tw("Modifier mon choix", "Edit my choice")}
                  </button>}
                </div>
              </div>}
              {!guide && !hasStart && <Link className={textAction} to="/services/orientation">
                {tw("Aidez-moi à choisir le service", "Help me choose a service")}
              </Link>}
              {start && (!hasStart || editStart) && <OfferQuestion field={{ ...start, optional: true }}
                en={en} values={answers[start.key]} onChange={values => {
                  setEditStart(true);
                  update({ answers: { ...answers, [start.key]: values } });
                }} />}
              {fields.map(field => <OfferQuestion key={field.key} field={field} en={en} validate={validate}
                values={essentials[field.key]} onChange={values => updateCommon(field.key, values)} />)}
              {slug === "conseil-accompagnement-ia" && <p className="text-sm text-text-secondary">
                {tw("Ne partagez aucun contenu, nom de client ou donnée confidentielle dans cette demande.",
                  "Do not share confidential content, client names or sensitive data in this request.")}
              </p>}
              <div className="flex flex-wrap items-center gap-3 border-t border-border-accent pt-5">
                <button className={primaryAction} onClick={() => move("contact")}>
                  {included ? tw("Continuer vers mes coordonnées", "Continue to contact details")
                    : tw("Continuer avec l’essentiel", "Continue with the essentials")}
                </button>
                {isOffer(slug) && <button className={secondaryAction} onClick={openBrief}>
                  {briefKind === "diagnostic"
                    ? included ? tw("Revoir mon diagnostic", "Review my assessment") : tw("Faire le point sur mes usages", "Assess my current use")
                    : included ? tw("Revoir mon brief", "Review my brief") : tw("Détailler mon projet", "Add project details")}
                </button>}
              </div>
              {isOffer(slug) && <p className="text-sm text-text-secondary">
                {briefKind === "diagnostic"
                  ? tw("Le diagnostic est facultatif. Vous pouvez aussi demander directement un devis.", "The assessment is optional. You can also request a quote directly.")
                  : tw("Le brief est facultatif. Il vous aide à préciser vos attentes et les livrables.", "The optional brief helps you specify your expectations and deliverables.")}
              </p>}
            </>}
            {brief && <>
              {step === "start" && briefKind === "default" && <fieldset>
                <legend className="font-medium">{tw("Comment souhaitez-vous préciser votre demande ?", "How would you like to describe your needs?")}</legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {(["guided", "free"] as const).map(value => (
                    <label key={value} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border-accent px-3 py-2 text-sm has-[:checked]:bg-surface-accent-muted">
                      <input type="radio" name="brief-mode" checked={value === mode} onChange={() => update({ mode: value })} />
                      {value === "guided" ? tw("J’aimerais être guidé", "Guide me") : tw("Je sais ce qu’il me faut", "I know what I need")}
                    </label>
                  ))}
                </div>
              </fieldset>}
              {children}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-accent pt-5">
                <button className={secondaryAction} onClick={() => move(path[index - 1].id)}>{tw("Retour", "Back")}</button>
                <button className={primaryAction} onClick={() => move(path[index + 1].id)}>
                  {path[index + 1].id === "contact" ? tw("Mes coordonnées", "Contact details") : tw("Continuer", "Continue")}
                </button>
              </div>
              <div className="flex flex-wrap justify-between gap-x-4">
                {path[index + 1].id !== "contact" && <button className={textAction}
                  onClick={() => move(briefKind === "diagnostic" ? "recommendation" : "contact")}>
                  {briefKind === "diagnostic"
                    ? tw("Voir ma recommandation", "View my recommendation")
                    : tw("Terminer le brief ici", "Finish this brief here")}
                </button>}
              </div>
            </>}
            {step === "contact" && <>
              <p className="rounded-xl bg-surface-accent-muted p-4 text-sm">
                {tw("Je vous répondrai par e-mail. Vous pourrez relire votre demande avant de l’envoyer.",
                  "I’ll reply by email. You can review your request before sending it.")}
              </p>
              <OfferQuestion field={contactName} en={en} validate={validate} values={essentials.contactName}
                onChange={values => updateCommon("contactName", values)} />
              <label className="block font-medium">{tw("Adresse e-mail", "Email address")}
                <input type="email" autoComplete="off" placeholder="alex@example.com" required maxLength={254}
                  value={contact.email} aria-invalid={validate && !validEmail}
                  aria-describedby={validate && !validEmail ? "request-email-error" : undefined}
                  onChange={e => updateContact({ email: e.target.value })} className={inputClass} />
              </label>
              {validate && !validEmail && <p id="request-email-error" className="text-sm text-rose-700 dark:text-rose-300">
                {tw("Indiquez une adresse valide, par exemple alex@example.com.", "Enter a valid address, such as alex@example.com.")}
              </p>}
              <label className="block font-medium">{tw("Numéro WhatsApp (facultatif)", "WhatsApp number (optional)")}
                <input type="tel" autoComplete="off" maxLength={32} value={contact.phone}
                  onChange={e => updateContact({ phone: e.target.value })} className={inputClass} />
              </label>
              <label className="flex min-h-12 items-center gap-2">
                <input type="checkbox" checked={contact.copy} onChange={e => updateContact({ copy: e.target.checked })} />
                {tw("Recevoir une copie de ma demande par e-mail", "Email me a copy of my request")}
              </label>
              {contact.copy && <p className="text-sm text-text-secondary">
                {tw("Après l’envoi, un code vous permettra de recevoir une copie texte sans les pièces jointes.",
                  "After you submit, verify your address with a code to get a text copy without attachments.")}
              </p>}
              <div className="flex flex-wrap justify-between gap-3">
                <button className={secondaryAction} onClick={() => move(path[index - 1].id)}>{tw("Retour", "Back")}</button>
                <button className={primaryAction} onClick={() => move("review")}>{tw("Voir le récapitulatif", "Review my answers")}</button>
              </div>
            </>}
            {step === "review" && <fieldset className="min-w-0 space-y-5" disabled={sending} aria-busy={sending}>
              <section className="border-b border-border-accent pb-3">
                <h3 className="font-serif text-2xl">{service}</h3>
                {statement && <p className="mt-2 text-sm text-text-accent">{statement}</p>}
                <dl className="mt-3 space-y-3">
                  {fields.filter(field => answered(field, essentials[field.key])).map(field => (
                    <div key={field.key}>
                      <dt className="font-medium">{field.label[en ? 1 : 0]}</dt>
                      <dd className="whitespace-pre-wrap break-words text-text-secondary">{describeAnswer(field, essentials[field.key], en)}</dd>
                    </div>
                  ))}
                </dl>
                <button className={textAction} onClick={() => move("request")}>{tw("Modifier mon projet", "Edit my project")}</button>
              </section>
              {included && summary?.(move)}
              {isOffer(slug) && <button className={textAction} onClick={included ? () => update({ included: false }) : openBrief}>
                {included ? tw("Retirer le brief de cette demande", "Remove the brief from this request") : tw("Ajouter des précisions", "Add project details")}
              </button>}
              <section className="space-y-2">
                <h3 className="font-serif text-2xl">{coordinates.title}</h3>
                <p className="break-words">{essentials.contactName?.[0]} · {contact.email.trim()}</p>
                {contact.phone.trim() && <p className="break-words">WhatsApp : {contact.phone.trim()}</p>}
                <p>{contact.copy ? tw("Copie demandée", "Copy requested") : tw("Copie non demandée", "No copy requested")}</p>
                <button className={textAction} onClick={() => move("contact")}>{tw("Modifier mes coordonnées", "Edit my details")}</button>
              </section>
              <p className="text-sm text-text-secondary">
                {tw("Votre demande et les éléments ci-dessus seront transmis à Carole dans son espace privé. Cet envoi ne vous engage à rien.",
                  "Carole will receive the details above in her private workspace. Sending a request carries no commitment.")}
              </p>
              {failure && <p role="alert" className="text-sm text-rose-800 dark:text-rose-200">
                {failure === "rate_limited" ? tw("Trop de tentatives. Gardez cet onglet ouvert et réessayez plus tard.", "Too many attempts. Keep this tab open and try again later.")
                  : failure === "invalid_asset" ? tw("Impossible de joindre une image. Vérifiez vos références puis réessayez.", "We couldn’t attach an image. Check your references and try again.")
                  : failure === "invalid_quote" || failure === "payload_too_large" ? tw("Vérifiez vos coordonnées et la longueur de vos réponses.", "Check your contact details and the length of your answers.")
                  : tw("La réception n’est pas confirmée. Vos réponses sont conservées dans cet onglet. Réessayez sans les modifier pour éviter un doublon.",
                    "Receipt isn’t confirmed. Your answers are still in this tab. Retry without editing to avoid a duplicate.")}
              </p>}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button className={primaryAction} onClick={submit}>
                  {sending ? tw("Envoi en cours…", "Sending…") : failure ? tw("Réessayer l’envoi", "Try again") : tw("Envoyer ma demande", "Send my request")}
                </button>
              </div>
            </fieldset>}
            {receipt && <QuoteReceipt en={en} />}
          </div>
        </section>
      </div>
    </div>
  </div>;
}
