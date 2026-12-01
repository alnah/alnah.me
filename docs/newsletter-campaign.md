# Newsletter campaign footer

Footer appended to every campaign sent by Listmonk, plus the subject pattern.
Paste the footer into the campaign template, after `{{ template "content" . }}`.

This is not the confirmation email: that one lives in
`docs/newsletter-optin.md`.

## What the template must not contain

- `{{ TrackView }}`: it inserts the 1x1 open pixel. The default campaign
  template ends with it (`static/email-templates/default.tpl`). Re-adding it
  would silently undo the no-tracking decision.
- `{{ TrackLink }}` or any rewritten link: click tracking is off, and the footer
  must not reintroduce it.
- Images, and bold text on the newsletter name.

## Subject pattern

```
Le FLE et la tech — <titre de l'article>
```

Rules:

- the newsletter name comes first, so the message is identifiable in an inbox;
- no promotional prefix, no emoji, no "urgence";
- the rest of the subject is the article title, unchanged;
- if the title is very long, truncate it, never the newsletter name.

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
    <td align="center" style="padding:0 24px 32px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="max-width:600px;border-top:1px solid rgba(33,37,41,0.16);padding-top:20px">
        <tr>
          <td class="nl-footer" align="center" style="font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:12px;line-height:1.5;color:#6c757d;text-align:center">

            <p style="margin:0 0 8px">
              Pour toute question, ou si vous voulez m'écrire,
              <a href="mailto:contact@alnah.me" style="color:#343a40;text-decoration:underline">contactez-moi</a>.
              Tous les messages sont lus.
            </p>

            <p style="margin:0 0 8px">
              Vous recevez ce message parce que vous êtes inscrit. Aucune donnée
              d'ouverture ni de clic n'est enregistrée. Conformément à la loi
              «&nbsp;informatique et libertés&nbsp;» du 6 janvier 1978 modifiée et au
              Règlement européen n°&nbsp;2016/679/UE du 27 avril 2016, vous pouvez
              <a href="{{ UnsubscribeURL }}" style="color:#343a40;text-decoration:underline;white-space:nowrap">désinscrire</a>.
              Vous pouvez aussi consulter la
              <a href="https://alnah.me/confidentialite/" style="color:#343a40;text-decoration:underline">politique de confidentialité</a>.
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
européen n° 2016/679/UE du 27 avril 2016, vous pouvez vous désinscrire.
Vous pouvez aussi consulter la
politique de confidentialité : https://alnah.me/confidentialite/

© Alexis Nahan • www.alnah.me
```

## Rationale

- Origin of the address, in one sentence: a reader who does not remember
  subscribing is the main source of complaints.
- The no-tracking promise, stated where it is true, in the same words as the
  confirmation email. It is the one thing this newsletter does differently.
- Retention, rights, sub-processors: they belong to the privacy page, which the
  footer links to. Repeating them here makes the footer longer than the article
  summary.
- Unsubscribe before the legal links: the reader looking for it finds it first.
- No bold on "Le FLE et la tech": the name is already in the sender, and emphasis
  in a footer reads as a banner.
- Copyright without a year: the file is not reissued to bump a date.
- Centred, like the confirmation email: the footer is a closing block, not a
  column of prose.
- The campaign body is capped at 600px, like this footer, so both blocks share
  one edge. The blog reads at 70ch, about 725px, but 600px holds roughly 71
  characters at 18.56px, under the 80-character ceiling of WCAG 1.4.8, and
  matches the width used by Grafana's email templates and by email practice in
  general. A 725px column would overrun narrow reading panes.

## To check in the admin

1. `{{ UnsubscribeURL }}` resolves and points at `list.alnah.me`.
2. The unsubscribe header setting is enabled, so one-click works from the mail
   client.
3. No `{{ TrackView }}` left in the template.
4. Campaign link tracking disabled, so the footer link is not rewritten.
5. Signed link expiry (`security.signed_links.ttl`, 120 days by default): an
   unsubscribe link in a year-old email may be refused.
6. Plain-text alternative attached to the campaign, not only HTML.
