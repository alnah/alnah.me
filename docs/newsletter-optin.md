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

The contact address is the public one declared in `src/config/site.ts`. Never
commit a personal address here: example values use `example.com`.

## HTML

```html
<div style="display:none;max-height:0;overflow:hidden;opacity:0">
  Confirmez votre adresse pour recevoir les nouveaux articles.
</div>

<style>
  @media (min-width: 481px) {
    .ol-copy { font-size: 18.56px !important; line-height: 1.75 !important; }
    .ol-footer { font-size: 13.44px !important; line-height: 1.6 !important; }
  }
</style>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
       style="background:#ffffff">
  <tr>
    <td align="center" style="padding:32px 16px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="max-width:600px;background:#ffffff">
        <tr>
          <td style="padding:36px 24px 24px">

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">

              <tr>
                <td align="center" style="padding-bottom:34px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:30px;line-height:1.15;font-weight:700;letter-spacing:-0.01em;color:#212529">
                  Le FLE et la tech
                </td>
              </tr>

              <tr>
                <td class="ol-copy" style="padding-bottom:18px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.7;color:#212529">
                  Bonjour,
                </td>
              </tr>

              <tr>
                <td style="padding-bottom:26px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.7;color:#212529">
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
                <td style="padding-bottom:12px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.7;color:#212529">
                  Vous pouvez aussi copier cette URL dans votre navigateur&nbsp;:
                </td>
              </tr>

              <tr>
                <td style="padding-bottom:26px">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                         style="background:#f8f9fa;border-radius:6px">
                    <tr>
                      <td align="center" style="padding:12px 14px;font-family:'IBM Plex Mono',SFMono-Regular,Menlo,monospace;font-size:13.44px;line-height:1.6;color:#495057;word-break:break-all">
                        <a href="{{ .OptinURL }}" style="color:#343a40;text-decoration:underline">{{ .OptinURL }}</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding-bottom:22px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.7;color:#212529">
                  Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.
                  Sans confirmation de votre part, l'adresse ne sera pas inscrite.
                </td>
              </tr>

              <tr>
                <td style="padding-bottom:16px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.7;color:#212529">
                  Vous recevrez un courriel à chaque nouvel article.
                  Aucune donnée d'ouverture ni de clic n'est enregistrée, et votre
                  adresse n'est ni vendue ni transmise. Je respecte vos données privées.
                </td>
              </tr>

              <tr>
                <td style="padding-bottom:30px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.7;color:#212529">
                  Merci pour votre inscription.
                </td>
              </tr>

              <tr>
                <td class="ol-copy" style="font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.7;color:#212529">
                  Alexis Nahan<br>
                  Le FLE et la tech
                </td>
              </tr>

            </table>

          </td>
        </tr>
      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="max-width:600px;margin-top:16px">
        <tr>
          <td class="ol-footer" align="center" style="border-top:1px solid rgba(33,37,41,0.16);padding-top:18px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:12px;line-height:1.5;color:#6c757d;text-align:center">
            <p style="margin:0 0 8px">
              Vous pouvez consulter la
              <a href="https://alnah.me/confidentialite/" style="color:#6c757d;text-decoration:underline">politique de confidentialité</a>.
            </p>
            <p style="margin:0 0 8px">
              Pour toute question,
              <a href="mailto:contact@alnah.me" style="color:#6c757d;text-decoration:underline">contactez-moi</a>.
            </p>
            <p style="margin:0">
              © Alexis Nahan &bull; www.alnah.me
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

Vous pouvez aussi copier cette URL dans votre navigateur :
[LIEN DE CONFIRMATION]

Si vous n'êtes pas à l'origine de cette demande, ignorez ce message. Sans
confirmation de votre part, l'adresse ne sera pas inscrite.

Vous recevrez un courriel à chaque nouvel article. Aucune donnée d'ouverture
ni de clic n'est enregistrée, et votre adresse n'est ni vendue ni transmise.
Je respecte vos données privées.

Merci pour votre inscription.

Alexis Nahan
Le FLE et la tech

--
Vous pouvez consulter la politique de confidentialité :
https://alnah.me/confidentialite/
Pour toute question, contactez-moi : contact@alnah.me
© Alexis Nahan • www.alnah.me
```

## Rationale

- Visual identity copied from the home page and the signup panel, not from an
  email template gallery: Fira Sans, 17px body on a 1.6 line height, wordmark in
  weight 700 at normal case, plain white page, no card frame: the only rule is
  the separator above the footer.
- Greys are pure neutral (`#212529`, `#495057`, `#6c757d`, `#343a40`), not the
  cool-tinted greys from `src/styles/tokens.css` (`#212529`, `#6c757d`,
  `#343a40`). The tokens carry a slight blue cast that reads as a tinted email
  against the site's white page. Same lightness, no hue.
- The call to action uses `#343a40` on white text, the same weight as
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
- Copy-paste URL sits in a box filled with `--color-surface` (`#f8f9fa`) and a
  `--radius-sm` (`6px`) radius, the same pair as the newsletter panel on the
  site (`.signup-panel` over `.surface-panel` in
  `src/components/NewsletterSignup.astro`). One filled block only, so the
  reader can tell the address apart from the prose.
- Explicit "ignore this message" exit: an unconfirmed signup produces no
  complaint, because the recipient is told that doing nothing is safe.
- No postal address in the footer: there is no legal entity to state.
