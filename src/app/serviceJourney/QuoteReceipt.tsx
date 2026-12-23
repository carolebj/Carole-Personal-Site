import { useEffect, useState } from "react";
import { Link } from "../routing/LocalizedLink";
import { primaryAction, secondaryAction } from "../pages/ServiceCatalogue";
import { useProject } from "./ProjectDraft";
import { quoteApi } from "./quoteRequest";

export function QuoteReceipt({ en }: { en: boolean }) {
  const tw = (fr: string, english: string) => en ? english : fr;
  const { attempt, receipt, reset, setReceipt } = useProject();
  const request = attempt.current!;
  const [retrying, setRetrying] = useState(false);
  const [copy, setCopy] = useState<"sending" | "verify" | "sent" | "error">("sending");
  const [code, setCode] = useState("");
  const [feedback, setFeedback] = useState("");
  const [checking, setChecking] = useState(false);
  const [retryFailed, setRetryFailed] = useState(false);

  const retryNotification = async () => {
    setRetrying(true);
    try {
      const saved = await request.send();
      if (attempt.current === request) setReceipt(saved);
      setRetryFailed(saved.notification !== "sent");
    } catch {
      setRetryFailed(true);
    } finally {
      setRetrying(false);
    }
  };

  const requestCode = async (again: boolean) => {
    setCopy("sending");
    setFeedback("");
    setCode("");
    try {
      const result = await request.getCode(again);
      if (result.copy !== "verify" && result.copy !== "sent") throw new Error("unexpected_response");
      setCopy(result.copy);
    } catch {
      setCopy("error");
    }
  };
  useEffect(() => {
    if (request.copy) void requestCode(false);
  }, [request]);

  const verify = async () => {
    if (checking || !/^\d{6}$/.test(code)) return;
    setChecking(true);
    setFeedback("");
    try {
      const response = await quoteApi("confirm-quote-copy", { ...request.keys, code });
      if (response.copy !== "sent") throw new Error("unexpected_response");
      request.markCopied();
      setCopy("sent");
    } catch (error) {
      const reason = error instanceof Error ? error.message : "";
      setFeedback(reason === "invalid_code"
        ? tw("Ce code est incorrect ou a expiré.", "This code is incorrect or expired.")
        : reason === "rate_limited"
          ? tw("Trop de tentatives. Réessayez un peu plus tard.", "Too many attempts. Please try again later.")
          : tw("La copie n’a pas pu être envoyée. Réessayez avec ce code.", "We couldn’t send your copy. Try again with this code."));
    } finally {
      setChecking(false);
    }
  };
  if (!receipt) return null;
  return <>
    <p role="status">{tw("Merci, j’ai bien reçu votre demande de devis. Je reviendrai vers vous par e-mail.",
      "Thank you, I’ve received your quote request. I’ll get back to you by email.")}</p>
    <p className="break-all text-sm text-text-secondary">{tw("Référence : ", "Reference: ")}{receipt.submissionId}</p>
    {receipt.notification === "pending" && <div className="space-y-2 rounded-xl bg-surface-accent-muted p-4">
      <p role="status">{tw("Votre demande est enregistrée, mais l’alerte par e-mail n’est pas confirmée. Inutile de remplir le formulaire à nouveau.",
        "Your request is saved, but the email alert hasn’t been confirmed. You don’t need to fill in the form again.")}</p>
      <button className={secondaryAction} disabled={retrying} onClick={retryNotification}>
        {retrying ? tw("Envoi en cours…", "Sending…") : tw("Relancer la notification", "Retry notification")}
      </button>
      {retryFailed && !retrying && <p role="alert">{tw("L’alerte reste en attente.", "The notification is still pending.")}</p>}
    </div>}
    {request.copy && <section className="space-y-3 border-t border-border-accent pt-5">
      <h3 className="font-serif text-2xl">{tw("Votre copie", "Your copy")}</h3>
      {copy === "sending" && <p role="status">{tw("Envoi du code…", "Sending your code…")}</p>}
      {copy === "error" && <p role="alert">{tw("Impossible d’envoyer le code. Vous pourrez réessayer un peu plus tard.",
        "We couldn’t send the code. Please try again later.")}</p>}
      {copy === "sent" && <p role="status">{tw("Votre copie a été envoyée par e-mail.", "Your copy has been emailed to you.")}</p>}
      {copy === "verify" && <form className="space-y-3" onSubmit={e => { e.preventDefault(); void verify(); }}>
        <p>{tw("Saisissez le code envoyé à votre adresse. Il est valable 10 minutes.", "Enter the code we emailed you. It’s valid for 10 minutes.")}</p>
        <label className="block font-medium">{tw("Code à six chiffres", "Six-digit code")}
          <input className="mt-2 block w-full max-w-60 rounded-xl border border-border-accent bg-transparent p-3 tracking-widest"
            autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" required maxLength={6} value={code}
            onChange={e => setCode(e.target.value.replace(/\D/g, ""))} />
        </label>
        {feedback && <p role="alert">{feedback}</p>}
        <button type="submit" disabled={checking} className={primaryAction}>
          {checking ? tw("Vérification…", "Verifying…") : tw("Recevoir ma copie", "Send my copy")}
        </button>
      </form>}
      {(copy === "verify" || copy === "error") && <button className="min-h-12 text-text-accent underline" disabled={checking} onClick={() => requestCode(true)}>
        {tw("Renvoyer un code", "Send another code")}
      </button>}
    </section>}
    <Link className={secondaryAction} to="/services" onClick={reset}>
      {tw("Commencer un autre projet", "Start another project")}
    </Link>
  </>;
}
