# Newsletter double opt-in

Confirmation email sent by Listmonk when someone subscribes. It is the
`subscriber-optin` notification, embedded in the binary
(`static/email-templates/subscriber-optin.html`), not a template editable from
the admin. Serving this version means mounting it over the embedded copy:
Listmonk is started with `--static-dir /listmonk/static` and the file is placed in
`email-templates/`, which is merged over the embedded filesystem at startup. No
image rebuild, no fork. Version 6.2.0 loads `*.html` only: no `.txt` part is
sent, whatever the directory contains.

Design: white page, Fira Sans body, centred wordmark, prominent button, plain-text
fallback URL. Colours and spacing follow the site.

Constraints carried over from the newsletter policy:

- no tracking pixel, no image, no tracked link: the template must not add any;
- the button is the only filled element; the URL below it is the fallback;
- the thank-you line comes after the button: it thanks for subscribing, not for
  confirming;
- the footer carries the contact address and the privacy page.

Two values depend on the instance: `{{ .OptinURL }}` resolves from the Listmonk
configuration, and `{{ .Subscriber.Email }}` is the address being confirmed. The
plain-text block keeps `[LIEN DE CONFIRMATION]` placeholders: replace both when
writing `subscriber-optin.txt`.

The contact address is the public one declared in `src/config/site.ts`. Never
commit a personal address here: example values use `example.com`.

## Subject

A notification subject comes from the instance translation
(`subscribers.optinSubject`), not from the template, except when the template
carries a marked title. `notifs.GetTplSubject` extracts a `<title data-i18n>`
rendered anywhere in the body, uses its text as the subject, then strips the
title from the message. Without the `data-i18n` marker the title is ignored and
the translation wins.

The deployed file therefore carries:

```
<title data-i18n>Vérifiez votre adresse e-mail pour recevoir la newsletter</title>
```

The default translation says `Confirmer votre abonnement`, which reads like a
third confirmation step after the site form and the email. This title replaces
it for the opt-in notification only. Keep the marker: dropping it silently
restores the default subject.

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
                     style="display:inline-block;padding:19px 34px;background:#343a40;color:#ffffff;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:20px;font-weight:700;line-height:1;text-decoration:none;border-radius:999px">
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
                        <a href="{{ .OptinURL }}" style="color:#343a40;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px">{{ .OptinURL }}</a>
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
                  Votre adresse e-mail ne sera jamais vendue à un tiers. Je respecte votre vie privée. Vous pourrez vous désinscrire en un clic à tout moment.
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
                  <a href="https://alnah.me/" style="color:#343a40;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px">www.alnah.me</a>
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
              <a href="https://alnah.me/confidentialite/" style="color:#6c757d;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px">politique de confidentialité</a>.
            </p>
            <p style="margin:0 0 8px">
              Pour toute question,
              <a href="mailto:contact@alnah.me" style="color:#6c757d;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px">contactez-moi</a>.
            </p>
            <p style="margin:0">
              © Alexis Nahan &bull; <a href="https://alnah.me/" style="color:#6c757d;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px">www.alnah.me</a>
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
```

## Plain text

Not sent by v6.2.0, which loads `*.html` only. Kept as the source for a
future plain-text part.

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

Votre adresse e-mail ne sera jamais vendue à un tiers. Je respecte votre vie privée. Vous pourrez vous désinscrire en un clic à tout moment.

Merci pour votre inscription.

Alexis Nahan
www.alnah.me

--
Vous pouvez consulter la politique de confidentialité :
https://alnah.me/confidentialite/
Pour toute question, contactez-moi : contact@alnah.me
© Alexis Nahan • www.alnah.me
```

## Rationale

- Identity copied from the home page and the signup panel: Fira Sans, 17px body
  at 1.7, wordmark weight 700 in normal case, white page, no card frame. One
  separator above the footer.
- Greys are pure neutral (`#212529`, `#495057`, `#6c757d`, `#343a40`): the tokens
  in `src/styles/tokens.css` carry a slight blue cast that reads as a tinted
  email against a white page.
- The button uses `--color-link` (`#343a40`) and `--radius-pill` (`999px`),
  with a 700 label at 20px. Values are literal: email clients do not resolve CSS
  custom properties in inline styles.
- Lowercase labels, no letter spacing: the site labels are lowercase and muted.
- Light theme only: the site is read on a white page.
- Fallback fonts Helvetica or Arial: most mail clients do not have Fira Sans.
- Thank-you after the button: it thanks for subscribing, not for confirming.
- The copy-paste URL sits in one filled block (`#f8f9fa`, 6px radius), the pair
  used by the signup panel (`.signup-panel` over `.surface-panel`).
- "Ignore this message" tells the recipient that doing nothing is safe.
- No postal address: there is no legal entity to state.
