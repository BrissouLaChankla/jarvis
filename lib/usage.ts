export type UsageSource = {
  id: string;
  name: string;
  needsManual: boolean;
  reason: string;
};

export const USAGE_SOURCES: UsageSource[] = [
  {
    id: "cursor",
    name: "Cursor",
    needsManual: true,
    reason: "Compte perso : pas d’API officielle. Saisie manuelle.",
  },
  {
    id: "codex",
    name: "Codex",
    needsManual: true,
    reason: "Abonnement ChatGPT / Codex : pas d’API d’usage. Saisie manuelle.",
  },
  {
    id: "claude",
    name: "Claude",
    needsManual: true,
    reason: "Abonnement claude.ai : pas d’API d’usage. Saisie manuelle.",
  },
  {
    id: "grok",
    name: "Grok",
    needsManual: true,
    reason: "Abonnement grok.com : pas d’API d’usage simple. Saisie manuelle.",
  },
  {
    id: "dots",
    name: "dots",
    needsManual: true,
    reason: "Pas d’API connue. Saisie manuelle.",
  },
];
