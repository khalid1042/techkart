export const CATEGORIES = ["Audio", "Wearables", "Computing", "Gaming", "Accessories"] as const;
export type Category = (typeof CATEGORIES)[number];
