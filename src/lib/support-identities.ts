export const SUPPORT_IDENTITIES = {
  founder: {
    label: "Antoine Valton — Founder",
    author: "Antoine Valton",
    avatar: "/ic/antoine.jpg",
  },
  team: {
    label: "UseWok Team",
    author: "UseWok Team",
    avatar: "/logo.png",
  },
} as const;

export type SupportIdentity = keyof typeof SUPPORT_IDENTITIES;