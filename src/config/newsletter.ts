import { SITE } from "./site.ts";
import { MERCI_PATH, PRIVACY_PATH } from "../lib/site-paths.ts";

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
  // The Listmonk bundle ships English only, so the widget strings live here.
  captchaStrings: {
    label: 'Je ne suis pas un robot',
    verifying: 'Vérification…',
    verified: 'Vérifié',
    verify: 'Vérifier',
    reload: 'Recharger',
    loading: 'Chargement…',
    error: 'Échec de la vérification. Réessayez.',
    expired: 'Vérification expirée. Réessayez.',
    verificationRequired: 'Vérification requise.',
    waitAlert: 'Vérification en cours. Patientez.',
    footer:
      'Protégé par <a href="https://altcha.org/" target="_blank" aria-label="Visiter Altcha.org">ALTCHA</a>',
    ariaLinkLabel: 'Visiter Altcha.org',
  },
  subscribeLabel: "S'abonner",
  privacyHref: PRIVACY_PATH,
  privacyNotice: "En vous abonnant, vous acceptez ma politique de confidentialité.",
} as const
