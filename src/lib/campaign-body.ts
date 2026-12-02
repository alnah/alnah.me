import { NEWSLETTER } from "../config/newsletter.ts";
import { SITE } from "../config/site.ts";
import { formatDate, markdownToPlainText } from "./content/format.ts";
import type { MarkdownPostEntry } from "./post-files.ts";
import { absoluteUrl } from "./seo-meta.ts";
import { postPath } from "./site-paths.ts";

export type CampaignPayload = {
  name: string;
  subject: string;
  body: string;
  altBody: string;
};

// Em dash, as documented in docs/newsletter-campaign.md.
const SEPARATOR = " — ";

const CALL_TO_ACTION_LABEL = "Lire l'article";

// Display host shared by the signature and the copyright.
const SITE_HOST = "www.alnah.me";

// No template applies to the text part: the HTML signature and footer live in
// the Listmonk template, so the plain-text alternative carries its own copies.
const PLAIN_TEXT_SIGNATURE = `${SITE.author.name}\n${SITE_HOST}`;

const PLAIN_TEXT_FOOTER = `--
Pour toute question, ou si vous voulez m'écrire, contactez-moi :
${SITE.author.email}. Tous les messages sont lus.

Vous recevez ce message parce que vous êtes inscrit. Aucune donnée
d'ouverture ni de clic n'est enregistrée. Conformément à la loi
« informatique et libertés » du 6 janvier 1978 modifiée et au Règlement
européen n° 2016/679/UE du 27 avril 2016, vous pouvez vous désinscrire :
{{ UnsubscribeURL }}
Vous pouvez aussi consulter la
politique de confidentialité : ${absoluteUrl(NEWSLETTER.privacyHref)}

© ${SITE.author.name} • ${SITE_HOST}`;

/** Filled call to action appended to the Markdown body: Listmonk keeps raw HTML. */
function renderCallToAction(articleUrl: string) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td align="center" style="padding:6px 0 0">
      <a href="${articleUrl}"
         style="display:inline-block;padding:19px 34px;background:#343a40;color:#ffffff;font-family:'Fira Sans','Helvetica Neue',Arial,sans-serif;font-size:20px;font-weight:700;line-height:1;text-decoration:none;border-radius:999px">
        ${CALL_TO_ACTION_LABEL}
      </a>
    </td>
  </tr>
</table>`;
}

export function campaignSubject(entry: MarkdownPostEntry): string {
  return `${SITE.title}${SEPARATOR}${entry.postData.title}`;
}

/**
 * Build the Listmonk campaign fields from a post. The Markdown prose is kept as
 * written, then the call to action is appended: Listmonk renders both. The text
 * alternative converts the prose only, so the button label appears only once.
 */
export function buildCampaignPayload(entry: MarkdownPostEntry): CampaignPayload {
  const prose = entry.postData.newsletter;

  if (!prose) {
    throw new Error(
      `Post "${entry.slug}" has no newsletter body: add the "newsletter" frontmatter field`
    );
  }

  const articleUrl = absoluteUrl(postPath(entry.slug));

  return {
    name: `${entry.slug}${SEPARATOR}${formatDate(entry.postData.date)}`,
    subject: campaignSubject(entry),
    body: `${prose}\n\n${renderCallToAction(articleUrl)}`,
    altBody: [
      markdownToPlainText(prose),
      `${CALL_TO_ACTION_LABEL} : ${articleUrl}`,
      PLAIN_TEXT_SIGNATURE,
      PLAIN_TEXT_FOOTER
    ].join("\n\n")
  };
}
