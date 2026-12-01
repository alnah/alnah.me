# Newsletter double opt-in

Confirmation email sent by Listmonk when someone subscribes. Paste it into the
double opt-in template in the Listmonk admin (`Campagnes` → `Modèles`, to
confirm on 6.2.0).

Constraints carried over from the newsletter policy:

- no tracking pixel, no image, no tracked link: the template must not add any;
- the confirmation button is the single call to action;
- the thank-you line comes after the button, so it thanks for the intent, not
  for the confirmation;
- the footer states the identity, the contact address, and the privacy page.

Two values depend on the instance and must be checked before the first send:
`{{ .Subscriber.Email }}` and `{{ .OptinURL }}`.

## HTML

```html
<div style="display:none;max-height:0;overflow:hidden;opacity:0">
  Confirmez votre adresse pour recevoir les nouveaux articles.
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
       style="background:#f8f9fa;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="max-width:600px;background:#ffffff;border-radius:12px;padding:48px 40px">

        <tr>
          <td align="center" style="padding-bottom:28px">
            <h1 style="margin:0;font-size:28px;line-height:1.25;font-weight:700;color:#212529">
              Confirmez votre adresse
            </h1>
          </td>
        </tr>

        <tr>
          <td align="center" style="padding-bottom:36px">
            <p style="margin:0;font-size:17px;line-height:1.6;color:#495057">
              Cliquez sur le bouton ci-dessous pour confirmer que
              <strong style="color:#212529">{{ .Subscriber.Email }}</strong>
              est bien l'adresse qui doit recevoir la newsletter.
            </p>
          </td>
        </tr>

        <tr>
          <td align="center" style="padding-bottom:28px">
            <a href="{{ .OptinURL }}"
               style="display:block;padding:18px 24px;background:#212529;color:#ffffff;font-size:17px;font-weight:600;text-decoration:none;border-radius:8px">
              Confirmer mon adresse
            </a>
          </td>
        </tr>

        <tr>
          <td align="center" style="padding-bottom:36px">
            <p style="margin:0;font-size:17px;line-height:1.6;color:#495057">
              Merci pour votre inscription à la newsletter
              <strong style="color:#212529">Le FLE et la tech</strong>.
            </p>
          </td>
        </tr>

        <tr>
          <td style="border-top:1px solid #dee2e6;padding-top:28px">
            <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#6c757d">
              Vous recevrez un courriel à chaque nouvel article, environ deux fois par mois.
              Rien d'autre. Aucune donnée d'ouverture ni de clic n'est enregistrée, et votre
              adresse n'est ni vendue ni transmise.
            </p>
            <p style="margin:0;font-size:14px;line-height:1.6;color:#6c757d">
              Si vous n'êtes pas à l'origine de cette demande, supprimez simplement ce message.
              Sans confirmation, vous ne serez pas inscrit.
            </p>
          </td>
        </tr>

      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="max-width:600px;margin-top:20px">
        <tr>
          <td align="center" style="font-size:12px;line-height:1.6;color:#6c757d">
            Alexis Nahan — alnah.me ·
            <a href="mailto:contact@alnah.me" style="color:#6c757d">contact@alnah.me</a><br>
            <a href="https://alnah.me/confidentialite/" style="color:#6c757d">Politique de confidentialité</a>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
```

## Plain text

```
Confirmez votre adresse

Cliquez sur le lien ci-dessous pour confirmer que cette adresse est bien
celle qui doit recevoir la newsletter.

[LIEN DE CONFIRMATION]

Merci pour votre inscription à la newsletter Le FLE et la tech.

Vous recevrez un courriel à chaque nouvel article, environ deux fois par
mois. Rien d'autre. Aucune donnée d'ouverture ni de clic n'est enregistrée,
et votre adresse n'est ni vendue ni transmise.

Si vous n'êtes pas à l'origine de cette demande, supprimez simplement ce
message. Sans confirmation, vous ne serez pas inscrit.

--
Alexis Nahan — alnah.me
contact@alnah.me
https://alnah.me/confidentialite/
```

## Rationale

- Thank-you after the button: reads as a courtesy for subscribing, not as a
  claim that the confirmation already happened.
- Explicit "ignore this message" exit: an unconfirmed signup produces no
  complaint, because the recipient is told that doing nothing is safe.
- Footer repeats the identity and the privacy page, as required in every send.
- Colours come from `src/styles/tokens.css` so the email matches the site.
