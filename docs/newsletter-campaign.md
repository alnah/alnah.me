# Newsletter campaign template

Shell, header, call to action, and footer for every campaign sent by Listmonk,
plus the subject pattern. Paste the shell into the campaign template, the footer
at the end of the same template, and the call to action at the end of each
post's `newsletter` frontmatter.

This is not the confirmation email: that one lives in
`docs/newsletter-optin.md`.

## What the template must not contain

- `{{ TrackView }}`: it inserts the 1x1 open pixel. The default campaign
  template ends with it (`static/email-templates/default.tpl`). Re-adding it
  restores the open pixel and breaks the no-tracking decision.
- `{{ TrackLink }}` or any rewritten link: click tracking is off, and the footer
  must not reintroduce it.
- Images, and bold text on the newsletter name.

## Template shell, HTML

Replaces the default campaign template (`static/email-templates/default.tpl`),
which caps the column at 525px, uses Listmonk's greys, and ends with
`{{ TrackView }}`. The wordmark block is the one from
`docs/newsletter-optin.md`: 30px, weight 700, normal case, centred. The content
slot holds the Markdown body rendered by Listmonk. That HTML has no classes, so
its typography is set on `.nl-body` in the `<style>` block. The signature sits
below the content slot, above the footer.

```html
<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ .Campaign.Subject }}</title>
    <style>
      .nl-body a { color: #343a40; text-decoration: underline; text-underline-offset: 2px; text-decoration-thickness: 1px; }
      .nl-body p, .nl-body ul, .nl-body ol { margin: 0 0 18px; }
      .nl-body > :last-child { margin-bottom: 0; }
      .nl-body h2, .nl-body h3 { margin: 26px 0 12px; font-size: 20px; line-height: 1.3; }
      @media (min-width: 481px) {
        .nl-body { font-size: 18.56px !important; line-height: 1.75 !important; }
        .nl-footer { font-size: 13.44px !important; line-height: 1.6 !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:#ffffff">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
           style="background:#ffffff">
      <tr>
        <td align="center" style="padding:32px 16px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                 style="max-width:600px">
            <tr>
              <td align="right" style="padding-bottom:10px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:12px;line-height:1.5;color:#6c757d">
                <a href="{{ MessageURL }}" style="color:#6c757d;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px">Voir dans le navigateur</a>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding-bottom:24px;border-bottom:1px solid rgba(33,37,41,0.16);font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:30px;line-height:1.15;font-weight:700;letter-spacing:-0.01em;color:#212529">
                Le FLE et la tech
              </td>
            </tr>
            <tr>
              <td class="nl-body" style="padding-top:26px;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.7;color:#212529">
                {{ template "content" . }}
              </td>
            </tr>
            <tr>
              <td style="padding:34px 0;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:17px;line-height:1.7;color:#212529">
                Alexis Nahan<br>
                <a href="https://alnah.me/" style="color:#343a40;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px">www.alnah.me</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
```

The footer goes inside the same outer cell, after `{{ template "content" . }}`.
It has no horizontal padding, so its separator and text align with the body on
the 600px edge.

## Call to action, HTML

The script appends the button after the post body. Writers never paste it. The
background is `--color-link` (`#343a40`), the radius `--radius-pill` (`999px`),
the label 700 at 20px, above the 18.56px body, scaled with the padding. Values are written literally because email clients do not
resolve CSS custom properties in inline styles. Its URL is the canonical article
URL, derived from the slug. The Markdown renderer keeps raw HTML
(`models/common.go:118-121`).

```html
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td align="center" style="padding:6px 0 0">
      <a href="https://alnah.me/articles/<slug>/"
         style="display:inline-block;padding:19px 34px;background:#343a40;color:#ffffff;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:20px;font-weight:700;line-height:1;text-decoration:none;border-radius:999px">
        Lire l'article
      </a>
    </td>
  </tr>
</table>
```

Plain-text alternative, appended to the converted body. The signature and the
footer follow, because no template applies to the text part:

```
Lire l'article : https://alnah.me/articles/<slug>/

Alexis Nahan
www.alnah.me
```

## Subject pattern

```
<titre de l'article>
```

Rules:

- no newsletter name and no sender name: the From field already shows the
  author, so the subject stays free;
- no promotional prefix, no emoji, no "urgence";
- the subject is the article title, unchanged. Keep titles short: nothing
  truncates the subject.

## Footer, HTML

```html
<style>
  @media (min-width: 481px) {
    .nl-footer { font-size: 13.44px !important; line-height: 1.6 !important; }
  }
</style>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
       style="background:#ffffff">
  <tr>
    <td align="center" style="padding:0 0 32px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="max-width:600px;border-top:1px solid rgba(33,37,41,0.16);padding-top:20px">
        <tr>
          <td class="nl-footer" align="center" style="font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:12px;line-height:1.5;color:#6c757d;text-align:center">

            <p style="margin:0 0 8px">
              Pour toute question, ou si vous voulez m'écrire,
              <a href="mailto:contact@alnah.me" style="color:#343a40;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px">contactez-moi</a>.
              Tous les messages sont lus.
            </p>

            <p style="margin:0 0 8px">
              Vous recevez ce message parce que vous êtes inscrit. Aucune donnée
              d'ouverture ni de clic n'est enregistrée. Conformément à la loi
              «&nbsp;informatique et libertés&nbsp;» du 6 janvier 1978 modifiée et au
              Règlement européen n°&nbsp;2016/679/UE du 27 avril 2016, vous pouvez vous
              <a href="{{ UnsubscribeURL }}" style="color:#343a40;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px;white-space:nowrap">désinscrire</a>.
              Vous pouvez aussi consulter la
              <a href="https://alnah.me/confidentialite/" style="color:#343a40;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px">politique de confidentialité</a>.
            </p>

            <p style="margin:0">
              © Alexis Nahan &bull; <a href="https://alnah.me/" style="color:#343a40;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px">www.alnah.me</a>
            </p>

          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
```

`{{ UnsubscribeURL }}` is a template function, not a data field
(`internal/manager/manager.go:427`). It returns a signed URL. Listmonk also sets
the `List-Unsubscribe` and `List-Unsubscribe-Post` headers on its own
(`internal/manager/manager.go:577-580`), provided the unsubscribe header setting
is enabled in the admin.

## Footer, plain text

```
--
Pour toute question, ou si vous voulez m'écrire, contactez-moi :
contact@alnah.me. Tous les messages sont lus.

Vous recevez ce message parce que vous êtes inscrit. Aucune donnée
d'ouverture ni de clic n'est enregistrée. Conformément à la loi
« informatique et libertés » du 6 janvier 1978 modifiée et au Règlement
européen n° 2016/679/UE du 27 avril 2016, vous pouvez vous désinscrire :
{{ UnsubscribeURL }}
Vous pouvez aussi consulter la
politique de confidentialité : https://alnah.me/confidentialite/

© Alexis Nahan • www.alnah.me
```

## Rationale

- The footer says where the address comes from: a reader who does not remember
  subscribing is the main source of complaints.
- It states the no-tracking promise in the same words as the confirmation email.
- Retention, rights, and sub-processors are on the privacy page, which the footer
  links to.
- `désinscrire` comes before the legal links, where the reader looks for it.
- The name is not bold: the sender already shows it. No copyright year: the file
  is not reissued to bump a date.
- The wordmark and its 1px separator match the confirmation email, and the footer
  closes the message with the same rule.
- No preheader line: the first line of the article is a better preview.
- The button reuses the signup button: one filled shape across the site and its
  emails.
- 600px wide, as in the confirmation email: at 18.56px the line stays under the
  80 characters of WCAG 1.4.8.

## To check in the admin

1. The default template is replaced, not extended: no 525px column, no Listmonk
   greys, no `{{ TrackView }}` left in the template.
2. `{{ UnsubscribeURL }}` resolves, and the unsubscribe header setting is
   enabled, so one-click works from the mail client.
3. Campaign link tracking disabled, so the footer link is not rewritten.
4. Signed link expiry (`security.signed_links.ttl`, 120 days by default): an
   unsubscribe link in a year-old email may be refused.
5. Plain-text alternative attached to the campaign, not only HTML, and the body
   links to the article in prose so text readers keep a URL.
6. Each campaign CTA points at the absolute canonical URL, trailing slash
   included.
