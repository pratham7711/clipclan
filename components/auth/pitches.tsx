"use client";

import { Sticker } from "@/app/LandingSticker";
import type { AuthPitch } from "./AuthShell";

export const AGENCY_SIGN_IN: AuthPitch = {
  audience: "agency",
  eyebrow: "For agencies and labels",
  title: (
    <>
      Run every campaign from <Sticker hue="paper">one board.</Sticker>
    </>
  ),
  steps: ["Brief your creators", "Track every post they publish", "Send the client a live report"],
};

export const AGENCY_SIGN_UP: AuthPitch = {
  audience: "agency",
  eyebrow: "For agencies and labels",
  title: (
    <>
      Start with <Sticker hue="paper">one</Sticker> campaign.
    </>
  ),
  steps: ["Create your workspace", "Brief your creators", "Track every post they publish", "Send the client a live report"],
};

export const CREATOR_SIGN_IN: AuthPitch = {
  audience: "creator",
  eyebrow: "For creators",
  title: (
    <>
      Every edit, <Sticker hue="paper">counted.</Sticker>
    </>
  ),
  steps: ["Join a campaign", "Post your edit", "Submit the link", "See your views"],
};

export const CREATOR_SIGN_UP: AuthPitch = {
  audience: "creator",
  eyebrow: "For creators",
  title: (
    <>
      Join campaigns with your <Sticker hue="paper">edits.</Sticker>
    </>
  ),
  steps: ["Create your account", "Join a campaign", "Post your edit", "See your views"],
};
