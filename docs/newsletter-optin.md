# Newsletter double opt-in

Confirmation email sent by Listmonk when someone subscribes. Paste it into the
double opt-in template in the Listmonk admin (`Campagnes` → `Modèles`, to
confirm on 6.2.0).

Design: white card on a light grey page, editorial serif body, centred
wordmark, compact button, plain-text fallback URL. The letter structure follows
a newspaper newsletter; the card and colours follow the site.

Constraints carried over from the newsletter policy:

- no tracking pixel, no image, no tracked link: the template must not add any;
- the button is the single call to action, with a copy-paste URL as fallback;
- the thank-you line comes after the button, so it thanks for the intent, not
  for the confirmation;
- the footer states the identity, the contact address, and the privacy page.

Two values depend on the instance and must be checked before the first send:
`{{ .Subscriber.Email }}` and `{{ .OptinURL }}`.

All addresses and URLs in this file are placeholders. Replace `contact@example.com`
with the real contact address when pasting into Listmonk; never commit a personal
address here.

## HTML

```html
<div style="display:none;max-height:0;overflow:hidden;opacity:0">
  Confirmez votre adresse pour recevoir les nouveaux articles.
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
       style="background:#f8f9fa">
  <tr>
    <td align="center" style="padding:32px 16px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="max-width:600px;background:#ffffff;border-radius:12px">
        <tr>
          <td style="padding:40px 24px">

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">

        <tr>
          <td align="center" style="padding-bottom:36px;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;color:#212529">
            Le FLE et la tech
          </td>
        </tr>

        <tr>
          <td style="padding-bottom:20px;font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.65;color:#212529">
            Bonjour,
          </td>
        </tr>

        <tr>
          <td style="padding-bottom:28px;font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.65;color:#212529">
            Je vérifie que les courriels partent vers la bonne adresse.
            Confirmez que <strong>{{ .Subscriber.Email }}</strong> est bien
            celle que vous souhaitez utiliser pour recevoir la newsletter.
          </td>
        </tr>

        <tr>
          <td align="center" style="padding-bottom:32px">
            <a href="{{ .OptinURL }}"
               style="display:inline-block;padding:15px 22px;background:#212529;color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;font-weight:600;text-decoration:none;border-radius:6px">
              Confirmer mon adresse
            </a>
          </td>
        </tr>

        <tr>
          <td style="padding-bottom:14px;font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.65;color:#212529">
            Vous pouvez aussi copier cette adresse dans votre navigateur :
          </td>
        </tr>

        <tr>
          <td style="padding-bottom:28px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                   style="border:1px solid #dee2e6;border-radius:8px">
              <tr>
                <td align="center" style="padding:16px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14px;line-height:1.5;color:#343a40;word-break:break-all">
                  <a href="{{ .OptinURL }}" style="color:#343a40;text-decoration:underline">{{ .OptinURL }}</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <tr>
          <td style="padding-bottom:24px;font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.65;color:#212529">
            Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.
            Sans clic sur le bouton, l'adresse n'est pas inscrite.
          </td>
        </tr>

        <tr>
          <td style="padding-bottom:18px;font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.65;color:#212529">
            Vous recevrez un courriel à chaque nouvel article, environ deux fois
            par mois. Aucune donnée d'ouverture ni de clic n'est enregistrée, et
            votre adresse n'est ni vendue ni transmise.
          </td>
        </tr>

        <tr>
          <td style="padding-bottom:34px;font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.65;color:#212529">
            Merci pour votre inscription.
          </td>
        </tr>

        <tr>
          <td style="font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.65;color:#212529">
            Alexis Nahan<br>
            Le FLE et la tech
          </td>
        </tr>

      </table>

          </td>
        </tr>
      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="max-width:600px;margin-top:24px">
        <tr>
          <td style="border-top:1px solid #dee2e6;padding-top:20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:13px;line-height:1.6;color:#6c757d">
            <p style="margin:0 0 10px">
              <a href="https://alnah.me/confidentialite/" style="color:#6c757d">Politique de confidentialité</a>
            </p>
            <p style="margin:0 0 10px">
              Les réponses à ce message sont lues. Pour toute question :
              <a href="mailto:contact@example.com" style="color:#6c757d">contact@example.com</a>
            </p>
            <p style="margin:0">
              alnah.me
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
```

## Plain text

```
Le FLE et la tech

Bonjour,

Je vérifie que les courriels partent vers la bonne adresse. Confirmez que
cette adresse est bien celle que vous souhaitez utiliser pour recevoir la
newsletter.

[LIEN DE CONFIRMATION]

Vous pouvez aussi copier cette adresse dans votre navigateur :
[LIEN DE CONFIRMATION]

Si vous n'êtes pas à l'origine de cette demande, ignorez ce message. Sans
clic sur le bouton, l'adresse n'est pas inscrite.

Vous recevrez un courriel à chaque nouvel article, environ deux fois par
mois. Aucune donnée d'ouverture ni de clic n'est enregistrée, et votre
adresse n'est ni vendue ni transmise.

Merci pour votre inscription.

Alexis Nahan
Le FLE et la tech

--
Politique de confidentialité : https://alnah.me/confidentialite/
Les réponses à ce message sont lues. Pour toute question : contact@example.com
alnah.me
```

## Rationale

- Salutation and signature: the email is a letter from one person, not a
  service notification. It reads as written, not generated.
- Thank-you after the button: reads as a courtesy for subscribing, not as a
  claim that the confirmation already happened.
- Copy-paste URL: some clients strip the button styling; the raw link keeps the
  confirmation possible.
- Explicit "ignore this message" exit: an unconfirmed signup produces no
  complaint, because the recipient is told that doing nothing is safe.
- No postal address in the footer: there is no legal entity to state. Adding a
  placeholder address would be worse than omitting it. Revisit if the status
  changes.
- Colours come from `src/styles/tokens.css` so the email matches the site.
