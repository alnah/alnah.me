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
          <td style="padding:36px 24px">

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">

              <tr>
                <td align="center" style="padding-bottom:34px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:30px;line-height:1.15;font-weight:700;letter-spacing:-0.01em;color:#212529">
                  Le FLE et la tech
                </td>
              </tr>

              <tr>
                <td style="padding-bottom:18px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.6;color:#212529">
                  Bonjour,
                </td>
              </tr>

              <tr>
                <td style="padding-bottom:26px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.6;color:#212529">
                  Je vérifie que les courriels partent vers la bonne adresse.
                  Confirmez que <strong>{{ .Subscriber.Email }}</strong> est bien
                  celle que vous souhaitez utiliser pour recevoir la newsletter.
                </td>
              </tr>

              <tr>
                <td align="center" style="padding-bottom:30px">
                  <a href="{{ .OptinURL }}"
                     style="display:inline-block;padding:13px 24px;background:#343a40;color:#ffffff;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:14px;font-weight:400;line-height:1;text-decoration:none;border-radius:16px">
                    Confirmer mon adresse
                  </a>
                </td>
              </tr>

              <tr>
                <td style="padding-bottom:12px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.6;color:#212529">
                  Vous pouvez aussi copier cette adresse dans votre navigateur&nbsp;:
                </td>
              </tr>

              <tr>
                <td style="padding-bottom:26px">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                         style="background:#f1f3f5;border-radius:6px">
                    <tr>
                      <td align="center" style="padding:12px 14px;font-family:'IBM Plex Mono',SFMono-Regular,Menlo,monospace;font-size:12px;line-height:1.5;color:#495057;word-break:break-all">
                        <a href="{{ .OptinURL }}" style="color:#343a40;text-decoration:underline">{{ .OptinURL }}</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding-bottom:22px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.6;color:#212529">
                  Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.
                  Sans confirmation de votre part, l'adresse n'est pas inscrite.
                </td>
              </tr>

              <tr>
                <td style="padding-bottom:16px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.6;color:#212529">
                  Vous recevrez un courriel à chaque nouvel article, environ deux fois
                  par mois. Aucune donnée d'ouverture ni de clic n'est enregistrée, et
                  votre adresse n'est ni vendue ni transmise. Je respecte vos données privées.
                </td>
              </tr>

              <tr>
                <td style="padding-bottom:30px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.6;color:#212529">
                  Merci pour votre inscription.
                </td>
              </tr>

              <tr>
                <td style="font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.6;color:#212529">
                  Alexis Nahan<br>
                  Le FLE et la tech
                </td>
              </tr>

            </table>

          </td>
        </tr>
      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="max-width:600px;margin-top:22px">
        <tr>
          <td style="border-top:1px solid rgba(33,37,41,0.16);padding-top:18px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:13px;line-height:1.5;color:#6c757d">
            <p style="margin:0 0 8px">
              <a href="https://alnah.me/confidentialite/" style="color:#6c757d;text-decoration:underline">Politique de confidentialité</a>
            </p>
            <p style="margin:0 0 8px">
              Les réponses à ce message sont lues. Pour toute question :
              <a href="mailto:contact@example.com" style="color:#6c757d;text-decoration:underline">contact@example.com</a>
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

Vous pouvez aussi copier cette adresse dans votre navigateur&nbsp;:
[LIEN DE CONFIRMATION]

Si vous n'êtes pas à l'origine de cette demande, ignorez ce message. Sans
confirmation de votre part, l'adresse n'est pas inscrite.

Vous recevrez un courriel à chaque nouvel article, environ deux fois par
mois. Aucune donnée d'ouverture ni de clic n'est enregistrée, et votre
adresse n'est ni vendue ni transmise. Je respecte vos données privées.

Merci pour votre inscription.

Alexis Nahan
Le FLE et la tech

--
Politique de confidentialité : https://alnah.me/confidentialite/
Les réponses à ce message sont lues. Pour toute question : contact@example.com
alnah.me
```

## Rationale

- Visual identity copied from the home page and the signup panel, not from an
  email template gallery: Fira Sans, 17px body on a 1.6 line height, wordmark in
  weight 700 at normal case, pale `#f8f9fa` panel on a white page, `1px` rule at
  16% opacity, `16px` radius, `#212529` text, `#6c757d` muted, `#343a40` links.
  Values mirror `src/styles/tokens.css`.
- The call to action uses `#343a40` on white text, the same pair as
  `.signup-button` in `src/components/NewsletterSignup.astro`.
- No uppercase labels and no letter spacing: the site labels ("articles
  récents", post metadata) are lowercase and muted. Earlier drafts capitalised
  the wordmark, which the home page never does.
- Light theme only. No `prefers-color-scheme` branch: the site is read on a
  white page and the email should not invent a dark variant.
- Fonts fall back to Helvetica or Arial: Fira Sans is not installed on most
  mail clients. Palette, spacing and radii carry the identity when the font
  does not.
- Thank-you after the button: reads as a courtesy for subscribing, not as a
  claim that the confirmation already happened.
- Copy-paste URL in IBM Plex Mono on `#f1f3f5`: some clients strip button
  styling, and the raw link keeps the confirmation possible.
- Explicit "ignore this message" exit: an unconfirmed signup produces no
  complaint, because the recipient is told that doing nothing is safe.
- No postal address in the footer: there is no legal entity to state.
