import founderAvatar from "@/assets/antoine-valton-founder.png.asset.json";

export const SUPPORT_IDENTITIES = {
  founder: {
    label: "Antoine Valton — Founder",
    author: "Antoine Valton",
    avatar: founderAvatar.url,
  },
  team: {
    label: "UseWok Team",
    author: "UseWok Team",
    avatar: "/logo.png",
  },
} as const;

export type SupportIdentity = keyof typeof SUPPORT_IDENTITIES;
