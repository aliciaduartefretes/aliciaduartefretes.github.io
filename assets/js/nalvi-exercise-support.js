(() => {
  "use strict";

  const supportEmail = "aliciaduartefretes@gmail.com";
  const translations = {
    es: ["Reportar un problema", "Reintentar pregunta", "Abrir correo", "Copiar diagnóstico", "Cerrar", "Copiado.", "Seleccioná el texto y copialo.", "No pudimos comprobar tu respuesta. Podés reintentar.", "El refuerzo tardó demasiado. Podés reintentar esta pregunta.", "Revisá el diagnóstico antes de enviarlo a soporte. Podés contar qué pasó en el correo."],
    en: ["Report a problem", "Retry question", "Open email", "Copy diagnostic", "Close", "Copied.", "Select and copy the text.", "We couldn't check your answer. You can retry.", "The review took too long. You can retry this question.", "Review the diagnostic before sending it to support. You can describe what happened in the email."],
    pt: ["Relatar um problema", "Tentar novamente", "Abrir e-mail", "Copiar diagnóstico", "Fechar", "Copiado.", "Selecione e copie o texto.", "Não foi possível verificar sua resposta. Tente novamente.", "A revisão demorou demais. Você pode tentar esta questão novamente.", "Revise o diagnóstico antes de enviá-lo ao suporte. Você pode descrever o que aconteceu no e-mail."],
    fr: ["Signaler un problème", "Réessayer la question", "Ouvrir le courriel", "Copier le diagnostic", "Fermer", "Copié.", "Sélectionnez et copiez le texte.", "Impossible de vérifier votre réponse. Vous pouvez réessayer.", "La révision a pris trop de temps. Vous pouvez réessayer cette question.", "Relisez le diagnostic avant de l’envoyer à l’assistance. Vous pouvez expliquer le problème par courriel."],
    it: ["Segnala un problema", "Riprova la domanda", "Apri email", "Copia diagnosi", "Chiudi", "Copiato.", "Seleziona e copia il testo.", "Non è stato possibile verificare la risposta. Puoi riprovare.", "Il ripasso ha richiesto troppo tempo. Puoi riprovare questa domanda.", "Controlla la diagnosi prima di inviarla all’assistenza. Puoi spiegare cosa è successo nell’email."],
    de: ["Problem melden", "Frage erneut versuchen", "E-Mail öffnen", "Diagnose kopieren", "Schließen", "Kopiert.", "Markiere und kopiere den Text.", "Deine Antwort konnte nicht geprüft werden. Du kannst es erneut versuchen.", "Die Wiederholung dauert zu lange. Du kannst diese Frage erneut versuchen.", "Prüfe die Diagnose, bevor du sie an den Support sendest. In der E-Mail kannst du beschreiben, was passiert ist."]
  };
  function copy(locale) {
    const [report, retry, email, copyDiagnostic, close, copied, select, checkError, timeout, help] =
      translations[locale] || translations.es;
    return { report, retry, email, copyDiagnostic, close, copied, select, checkError, timeout, help };
  }

  const body = document.getElementById("lessonBody");
  const report = document.getElementById("nalviExerciseReport");
  const retry = document.getElementById("nalviExerciseRetry");
  const dialog = document.getElementById("nalviExerciseReportDialog");
  const details = document.getElementById("nalviExerciseReportDetails");
  const email = document.getElementById("nalviExerciseReportEmail");
  const copyButton = document.getElementById("nalviExerciseReportCopy");
  const status = document.getElementById("nalviExerciseReportStatus");
  const currentCopy = () => copy(document.documentElement.lang);

  function localizeControls() {
    const labels = currentCopy();
    report.textContent = labels.report;
    retry.textContent = labels.retry;
    document.getElementById("nalviExerciseReportTitle").textContent = labels.report;
    document.getElementById("nalviExerciseReportHelp").textContent = labels.help;
    email.textContent = labels.email;
    copyButton.textContent = labels.copyDiagnostic;
    document.getElementById("nalviExerciseReportClose").textContent = labels.close;
  }

  report.addEventListener("click", () => {
    const data = body.dataset;
    if (!data.exerciseStage || dialog.open) return;
    const activity = data.nalviActiveActivityId || data.exerciseActivity;
    const subject = `[NALVI] Reporte de ejercicio · ${data.exerciseObjective || "Guaraní general"} · ${data.exerciseStage}`;
    details.value = [
      "Curso: Guaraní general",
      `Lección: ${data.exerciseLesson || "—"}`,
      `Objetivo: ${data.exerciseObjective || "—"}`,
      `Pregunta del objetivo: ${data.exerciseQuestion || "—"}`,
      `Actividad: ${activity || "—"}`,
      `Versión: ${window.GCA_BUILD || "—"}`,
      `Etapa: ${data.exerciseStage}`,
      `Idioma: ${document.documentElement.lang}`,
      `Fecha (UTC): ${new Date().toISOString()}`
    ].join("\n");
    email.href = `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(details.value)}`;
    status.textContent = "";
    dialog.showModal();
  });

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(details.value);
      status.textContent = currentCopy().copied;
    } catch {
      details.focus();
      details.select();
      status.textContent = currentCopy().select;
    }
  });

  localizeControls();
  new MutationObserver(localizeControls).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });
  window.NALVI_EXERCISE_SUPPORT = Object.freeze({ copy });
})();
