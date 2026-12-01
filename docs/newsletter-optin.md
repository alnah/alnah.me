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
       style="background:#ffffff">
  <tr>
    <td align="center" style="padding:32px 16px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="max-width:600px;background:#f8f9fa;border:1px solid rgba(33,37,41,0.16);border-radius:16px">
        <tr>
          <td style="padding:40px 24px">

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">

              <tr>
                <td align="center" style="padding-bottom:28px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:14px;line-height:1.3;letter-spacing:0.04em;text-transform:uppercase;color:#6c757d">
                  Le FLE et la tech
                </td>
              </tr>

              <tr>
                <td align="center" style="padding-bottom:14px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:23px;line-height:1.3;font-weight:600;color:#212529">
                  Confirmez votre adresse
                </td>
              </tr>

              <tr>
                <td align="center" style="padding-bottom:28px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.6;color:#212529">
                  Cliquez sur le bouton ci-dessous pour confirmer que
                  <strong>{{ .Subscriber.Email }}</strong> est bien l'adresse
                  qui doit recevoir la newsletter.
                </td>
              </tr>

              <tr>
                <td align="center" style="padding-bottom:28px">
                  <a href="{{ .OptinURL }}"
                     style="display:inline-block;padding:13px 24px;background:#212529;color:#ffffff;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:15px;font-weight:600;line-height:1.2;text-decoration:none;border-radius:16px">
                    Confirmer mon adresse
                  </a>
                </td>
              </tr>

              <tr>
                <td align="center" style="padding-bottom:20px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.6;font-weight:600;color:#212529">
                  Merci pour votre inscription
                </td>
              </tr>

              <tr>
                <td align="center" style="padding-bottom:28px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.6;color:#212529">
                  Un courriel à chaque nouvel article, environ deux fois par mois.
                  Aucune donnée d'ouverture ni de clic n'est enregistrée.
                </td>
              </tr>

              <tr>
                <td style="border-top:1px solid rgba(33,37,41,0.16);padding-top:24px">
                  <p style="margin:0 0 12px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:14px;line-height:1.6;color:#6c757d">
                    Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.
                    Sans clic sur le bouton, l'adresse n'est pas inscrite.
                  </p>
                  <p style="margin:0 0 12px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:14px;line-height:1.6;color:#6c757d">
                    Vous pouvez aussi copier cette adresse dans votre navigateur :
                  </p>
                  <p style="margin:0;padding:12px 14px;background:#f1f3f5;border-radius:6px;font-family:'IBM Plex Mono',SFMono-Regular,Menlo,monospace;font-size:12px;line-height:1.5;color:#495057;word-break:break-all;text-align:center">
                    <a href="{{ .OptinURL }}" style="color:#343a40;text-decoration:underline">{{ .OptinURL }}</a>
                  </p>
                </td>
              </tr>

            </table>

          </td>
        </tr>
      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="max-width:600px;margin-top:20px">
        <tr>
          <td style="font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:13px;line-height:1.6;color:#6c757d;text-align:center">
            <p style="margin:0 0 8px">
              <a href="https://alnah.me/confidentialite/" style="color:#6c757d;text-decoration:underline">Politique de confidentialité</a>
              &middot;
              <a href="mailto:contact@example.com" style="color:#6c757d;text-decoration:underline">contact@example.com</a>
            </p>
            <p style="margin:0">
              Alexis Nahan &middot; alnah.me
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

Confirmez votre adresse

Cliquez sur le lien ci-dessous pour confirmer que cette adresse est bien
celle qui doit recevoir la newsletter.

[LIEN DE CONFIRMATION]

Merci pour votre inscription

Un courriel à chaque nouvel article, environ deux fois par mois. Aucune
donnée d'ouverture ni de clic n'est enregistrée.

Si vous n'êtes pas à l'origine de cette demande, ignorez ce message. Sans
clic sur le bouton, l'adresse n'est pas inscrite.

Vous pouvez aussi copier cette adresse dans votre navigateur :
[LIEN DE CONFIRMATION]

--
Politique de confidentialité : https://alnah.me/confidentialite/
contact@example.com
Alexis Nahan · alnah.me
```

## Rationale

- Visual identity comes from the site, not from an email template gallery:
  Fira Sans for text, IBM Plex Mono for the raw URL, `#f8f9fa` panel on a white
  page, `1px` rule at 16% opacity, `16px` radius, `#212529` text, `#6c757d`
  muted, `#343a40` links. Values mirror `src/styles/tokens.css`.
- Light theme only. No `prefers-color-scheme` branch: the site is read on a
  white page and the email should not invent a dark variant.
- The call to action is filled in `#212529`, while site controls are bordered.
  This is the one deliberate deviation: a bordered button on a pale panel does
  not read as clickable in an inbox. Switching it back to bordered means
  `background:#f8f9fa;border:1px solid rgba(33,37,41,0.16);color:#212529`.
- Fonts fall back to Helvetica or Arial: Fira Sans is not installed on most
  mail clients. The palette, spacing and radii carry the identity when the font
  does not.
- Thank-you after the button: reads as a courtesy for subscribing, not as a
  claim that the confirmation already happened.
- Copy-paste URL in mono, on `#f1f3f5`: some clients strip button styling; the
  raw link keeps the confirmation possible.
- Explicit "ignore this message" exit: an unconfirmed signup produces no
  complaint, because the recipient is told that doing nothing is safe.
- No postal address in the footer: there is no legal entity to state.
