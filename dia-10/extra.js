(() => {
  const mail = document.querySelector('.d10-mail');
  const mailForm = mail.querySelector('form');
  const mailStatus = mail.querySelector('[data-mail-status]');
  const attachment = mail.querySelector('[data-attachment]');

  function showMailbox(view) {
    for (const pane of mail.querySelectorAll('[data-mail-pane]')) {
      pane.hidden = pane.dataset.mailPane !== view;
    }
    for (const button of mail.querySelectorAll('[data-mail-view]')) {
      if (button.dataset.mailView === view) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
  }

  for (const button of mail.querySelectorAll('[data-mail-view]')) {
    button.addEventListener('click', () => {
      mailStatus.textContent = '';
      showMailbox(button.dataset.mailView);
    });
  }
  showMailbox('inbox');

  attachment.addEventListener('click', () => {
    const attached = attachment.getAttribute('aria-pressed') !== 'true';
    attachment.setAttribute('aria-pressed', String(attached));
    attachment.textContent = attached ? 'Quitar parte de práctica' : 'Adjuntar parte de práctica';
    mailStatus.textContent = attached ? 'Adjunto simulado: Parte-camara.pdf' : 'Adjunto retirado.';
  });

  mailForm.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(mailForm);
    const to = fields.get('para').trim().toLowerCase();
    const cc = fields.get('cc').trim().toLowerCase();
    const subject = fields.get('asunto').trim();

    if (to !== 'supervisor@tienda.example' || cc !== 'control@tienda.example') {
      mailStatus.textContent = 'Usa supervisor@tienda.example en Para y control@tienda.example en CC.';
      return;
    }
    if (!subject || !fields.get('cuerpo').trim() || /^urgente[!. ]*$/i.test(subject)) {
      mailStatus.textContent = 'Completa el cuerpo y usa un asunto que identifique la novedad.';
      return;
    }

    const attached = attachment.getAttribute('aria-pressed') === 'true';
    mail.querySelector('[data-sent-message]').textContent = subject + (attached ? ' · Parte-camara.pdf' : '');
    showMailbox('sent');
    mailStatus.textContent = 'Envío simulado registrado en Enviados.';
    mailForm.reset();
    attachment.setAttribute('aria-pressed', 'false');
    attachment.textContent = 'Adjuntar parte de práctica';
  });

  const report = document.querySelector('.d10-report');
  const reportStatus = report.querySelector('[data-report-status]');
  const initialReportStatus = reportStatus.textContent;
  const opinions = /\b(?:sospechos[oa]s?|rar[oa]s?|parec[ií]a|seguramente|quer[ií]a robar|ladr[oó]n)\b/i;

  report.addEventListener('submit', event => {
    event.preventDefault();
    const fields = Array.from(new FormData(report));
    const empty = fields.filter(([, value]) => !value.trim()).map(([name]) => name);
    const flagged = fields.filter(([, value]) => opinions.test(value)).map(([name]) => name);
    if (empty.length) {
      reportStatus.textContent = 'Completa estos campos: ' + empty.join(', ') + '.';
    } else if (flagged.length) {
      reportStatus.textContent = 'Posible opinión en ' + flagged.join(', ') + '. Revisa si puedes describir un hecho observable o citar la fuente.';
    } else {
      reportStatus.textContent = 'Borrador completo. Comprueba manualmente las fuentes, las horas y el orden de los hechos.';
    }
  });

  report.addEventListener('reset', () => {
    reportStatus.textContent = initialReportStatus;
  });

  for (const form of [mailForm, report]) {
    form.addEventListener('keydown', event => event.stopPropagation());
  }
})();
