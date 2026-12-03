import { SHOW_MONEY } from "@/lib/moneyUi";

/* The marketplace pitched itself on pay per view. With money hidden from
   creators (SHOW_MONEY, lib/moneyUi.ts) it pitches the campaigns instead; the
   paid copy stays here and comes back with the switch. The page and its share
   card both read it, so the card cannot keep selling payouts on its own. */
export const PITCH = SHOW_MONEY
  ? {
      tagline: "Get paid per view",
      description:
        "Browse open campaigns from top brands and get paid for every verified view. Join content-reward campaigns on TikTok, Instagram, and YouTube.",
      short: "Browse open campaigns from top brands and get paid for every verified view.",
      headline: ["Get paid for ", "every view", " your content earns."],
      lede: "Browse open campaigns from brands, post your content, and earn a set rate per 1,000 verified views. No follower minimums.",
      lastStep: "Get paid on verified views",
    }
  : {
      tagline: "Open campaigns",
      description:
        "Browse open campaigns from brands on TikTok, Instagram, and YouTube. Join one, post your content, and see how it does.",
      short: "Browse open campaigns from brands, join one, and post your content.",
      headline: ["Open campaigns you can ", "join", " today."],
      lede: "Browse campaigns from brands, join the ones that fit, post your content and see how it does. No follower minimums.",
      lastStep: "The brand reviews it",
    };
