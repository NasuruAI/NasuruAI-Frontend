import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ai } from "@/lib/ai/client";
import {
  type HelpConversation,
  type HelpMessage,
  HelpRouteContext,
  lastQuestion,
  whatsappLink,
} from "@/lib/ai/help";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import { HelpChat } from "./HelpChat";
import { HelpView } from "./HelpView";

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/client")>();
  return { ...original, ai: { GET: vi.fn(), POST: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() } };
});

const api = ai as unknown as Record<"GET" | "POST", ReturnType<typeof vi.fn>>;
const ok = (data: unknown, status = 200) =>
  Promise.resolve({ data, response: new Response(null, { status }) });

const message = (overrides: Partial<HelpMessage>): HelpMessage => ({
  id: crypto.randomUUID(),
  role: "assistant",
  kind: "answer",
  text: "",
  citations: [],
  partial: false,
  offer_support: false,
  task_id: null,
  created_at: "2026-12-20T10:00:00Z",
  ...overrides,
});

const conversation = (messages: HelpMessage[], answering = false): HelpConversation => ({
  id: "11111111-1111-4111-8111-111111111111",
  messages,
  answering,
  created_at: "2026-12-20T10:00:00Z",
});

function renderChat(route = "") {
  render(
    <QueryClientProvider client={makeQueryClient()}>
      <HelpRouteContext.Provider value={{ route, setRoute: () => {} }}>
        <HelpChat />
      </HelpRouteContext.Provider>
    </QueryClientProvider>,
  );
}

beforeEach(() => window.sessionStorage.clear());
afterEach(() => vi.resetAllMocks());

describe("help helpers", () => {
  it("prefills WhatsApp with the question so the person needn't repeat it", () => {
    expect(whatsappLink()).toBe(
      `https://wa.me/2348129341700?text=${encodeURIComponent("Hello Nasuru, I need help.")}`,
    );
    expect(decodeURIComponent(whatsappLink(" My visa was refused "))).toContain(
      "I need help with: My visa was refused",
    );
  });

  it("finds the last thing the person asked", () => {
    expect(
      lastQuestion([
        message({ role: "user", kind: "question", text: "first" }),
        message({ text: "answer" }),
        message({ role: "user", kind: "question", text: "second" }),
        message({ text: "another" }),
      ]),
    ).toBe("second");
    expect(lastQuestion([])).toBe("");
  });
});

describe("help chat", () => {
  it("asks with the page's route, polls, and shows the answer with its quotes", async () => {
    const question = message({ role: "user", kind: "question", text: "Can my spouse work?" });
    const pending = conversation([question, message({ kind: "answering" })], true);
    const answered = conversation([
      question,
      message({
        text: "Yes, your spouse may work in Germany.",
        citations: [
          {
            source_id: "s1",
            name: "Make it in Germany",
            url: "https://example.org/blue-card",
            quote: "Your spouse is permitted to work.",
          },
        ],
      }),
    ]);
    api.POST.mockImplementation(() => ok(pending, 202));
    api.GET.mockImplementation(() => ok(answered));
    renderChat("de-blue-card");

    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "Can my spouse work?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    expect(await screen.findByText("Reading our verified pages…")).toBeInTheDocument();
    expect(api.POST.mock.calls[0][1].body).toEqual({
      message: "Can my spouse work?",
      route: "de-blue-card",
      conversation: null,
    });
    // The answer arrives on the next 2-second poll; leave room for a busy CI runner.
    expect(
      await screen.findByText("Yes, your spouse may work in Germany.", {}, { timeout: 10_000 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Your spouse is permitted to work.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Make it in Germany/ })).toHaveAttribute(
      "href",
      "https://example.org/blue-card",
    );
    expect(window.sessionStorage.getItem("nasuru.help.conversation")).toBe(answered.id);
  }, 20_000);

  it("hands over to a person on WhatsApp when asked", async () => {
    api.POST.mockImplementation(() =>
      ok(
        conversation([
          message({ role: "user", kind: "question", text: "talk to a person" }),
          message({ kind: "human", text: "Our team will help you.", offer_support: true }),
        ]),
      ),
    );
    renderChat();
    fireEvent.click(
      screen.getByRole("button", { name: "What is the Opportunity Card in Germany?" }),
    );
    const reply = (await screen.findByText("Our team will help you.")).parentElement!;
    const link = within(reply).getByRole("link", { name: /Chat with a person on WhatsApp/ });
    expect(link.getAttribute("href")).toContain("https://wa.me/2348129341700?text=");
    expect(decodeURIComponent(link.getAttribute("href")!)).toContain("talk to a person");
  });

  it("shows the server's reason when a message can't be sent", async () => {
    api.POST.mockImplementation(() =>
      Promise.resolve({
        error: { detail: "Wait for the answer to your last question." },
        response: new Response(null, { status: 400 }),
      }),
    );
    renderChat();
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "Hello" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
  });
});

describe("help page", () => {
  it("always offers WhatsApp, phone and email", () => {
    render(
      <QueryClientProvider client={makeQueryClient()}>
        <HelpView />
      </QueryClientProvider>,
    );
    expect(screen.getByRole("link", { name: /Chat on WhatsApp/ })).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/2348129341700"),
    );
    expect(screen.getByRole("link", { name: /\+234 812 934 1700/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /support@nasuru.com/ })).toBeInTheDocument();
  });
});
