import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Contact from "./Contact";
import { socials } from "@/data/socials";

const ENDPOINT = "https://formspree.io/f/xoqzgvow";

afterEach(() => vi.unstubAllGlobals());

async function fillAndSend(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Name"), "Jane");
  await user.type(screen.getByLabelText("Email"), "jane@example.com");
  await user.type(screen.getByLabelText("Message"), "Hello");
  await user.click(screen.getByRole("button", { name: /send message/i }));
}

describe("Contact", () => {
  beforeEach(() => {
    // jsdom has no IntersectionObserver; framer-motion's whileInView needs one.
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
  });

  it("renders the badge, headline and reply line", () => {
    render(<Contact />);
    expect(screen.getByText("Open to new opportunities")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Let's build something together."
    );
    expect(screen.getByText("Usually replies within 24h")).toBeInTheDocument();
  });

  it("renders every social link from the shared list", () => {
    render(<Contact />);
    for (const s of socials) {
      expect(screen.getByRole("link", { name: s.label })).toHaveAttribute("href", s.href);
    }
  });

  it("does not show an email address", () => {
    render(<Contact />);
    expect(screen.queryByText(/@/)).toBeNull();
  });

  it("labels every field with autocomplete", () => {
    render(<Contact />);
    expect(screen.getByLabelText("Name")).toHaveAttribute("autocomplete", "name");
    expect(screen.getByLabelText("Email")).toHaveAttribute("autocomplete", "email");
    expect(screen.getByLabelText("Message")).toBeInTheDocument();
  });

  it("posts to Formspree and shows success", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<Contact />);
    await fillAndSend(user);

    expect(fetchMock).toHaveBeenCalledWith(ENDPOINT, expect.objectContaining({ method: "POST" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Message sent! I'll get back to you soon."
      )
    );
    expect(screen.getByLabelText("Name")).toHaveValue("");
  });

  it("shows error on non-ok response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    const user = userEvent.setup();
    render(<Contact />);
    await fillAndSend(user);

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Something went wrong. Please try again."
      )
    );
    expect(screen.getByLabelText("Name")).toHaveValue("Jane");
  });

  it("shows error and keeps values when fetch rejects", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const user = userEvent.setup();
    render(<Contact />);
    await fillAndSend(user);

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Something went wrong. Please try again."
      )
    );
    expect(screen.getByLabelText("Name")).toHaveValue("Jane");
    expect(screen.getByRole("button", { name: /send message/i })).toBeEnabled();
  });

  it("disables the button while sending", async () => {
    const fetchMock = vi.fn().mockReturnValue(new Promise(() => {}));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<Contact />);
    await fillAndSend(user);

    const button = await screen.findByRole("button", { name: /sending/i });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
