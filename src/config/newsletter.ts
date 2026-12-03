import { SITE } from "./site.ts";
import { MERCI_PATH } from "../lib/site-paths.ts";

const LISTMONK_ORIGIN = "https://list.alnah.me";

export const NEWSLETTER = {
  heading: 'Ne manquez rien !',
  promise: "J'envoie un e-mail à chaque nouvelle publication.",
  emailPlaceholder: 'Votre adresse e-mail…',
  subscribeAction: `${LISTMONK_ORIGIN}/subscription/form`,
  thanksUrl: new URL(MERCI_PATH, SITE.siteUrl).toString(),
  listId: 'f20d7916-8b81-4af7-bc7c-1faf57538dfd',
  captchaScriptUrl: `${LISTMONK_ORIGIN}/public/static/altcha.umd.js`,
  captchaChallengeUrl: `${LISTMONK_ORIGIN}/api/public/captcha/altcha`,
  subscribeLabel: "S'abonner",
  privacyHref: '/confidentialite/',
  privacyNotice: "En vous abonnant, vous acceptez ma politique de confidentialité.",
} as const
