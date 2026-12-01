/**
 * @jest-environment node
 */

/* The sender must be on a domain Resend has verified. clipclan.app was
   verified on 2026-12-01; an unverified sender fails every send. */
jest.mock("@/lib/db", () => ({ db: {} }));

import { sendEmail } from "@/lib/email";

const realFetch = global.fetch;
const was = { key: process.env.RESEND_API_KEY, from: process.env.EMAIL_FROM };

afterEach(() => {
  global.fetch = realFetch;
  process.env.RESEND_API_KEY = was.key;
  if (was.from === undefined) delete process.env.EMAIL_FROM;
  else process.env.EMAIL_FROM = was.from;
});

async function senderOfOneSend(): Promise<string> {
  process.env.RESEND_API_KEY = "re_test";
  const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ id: "m1" }) });
  global.fetch = fetchMock as unknown as typeof fetch;
  await sendEmail({ to: "a@example.com", subject: "s", text: "t" });
  return JSON.parse(fetchMock.mock.calls[0][1].body).from;
}

it("sends from the ClipClan domain by default", async () => {
  delete process.env.EMAIL_FROM;
  expect(await senderOfOneSend()).toBe("ClipClan <alerts@clipclan.app>");
});

it("still honours EMAIL_FROM", async () => {
  process.env.EMAIL_FROM = "Ops <ops@example.com>";
  expect(await senderOfOneSend()).toBe("Ops <ops@example.com>");
});
