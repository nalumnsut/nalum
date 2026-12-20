import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createItemsFor } from "@/components/dashboard/createItems";
import CreateMenu from "@/components/dashboard/CreateMenu";
import ProfileMenu from "@/components/ProfileMenu";
import { MyEventsPanel } from "@/components/events/MyEventsPanel";
import EditEvent from "@/pages/dashboard/EditEvent";
import HostEvent from "@/pages/dashboard/HostEvent";
import api from "@/lib/api";

const auth = vi.hoisted(() => ({ role: "student" }));

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "u1", role: auth.role, email: "me@nsut.ac.in" },
    logout: vi.fn(),
  }),
}));
vi.mock("@/context/ProfileContext", () => ({
  useProfile: () => ({ profile: { user: { name: "Me", email: "me@nsut.ac.in" } } }),
}));
vi.mock("@/context/ContributionPopupContext", () => ({
  useContributionPopup: () => vi.fn(),
}));
vi.mock("@/lib/api", () => ({ default: { get: vi.fn() } }));
vi.mock("@/components/events/EventForm", () => ({
  EventForm: () => <div>event form</div>,
}));
vi.mock("@/components/PreloadLink", async () => {
  const { Link } = await import("react-router-dom");
  return { PreloadLink: Link };
});

const get = vi.mocked(api.get);
const event = {
  _id: "e1",
  title: "Reunion",
  event_date: "2099-01-01",
  creator_email: "me@nsut.ac.in",
  status: "rejected",
  likes: 0,
};

const serve = (allowed: boolean) =>
  get.mockImplementation((url: string) =>
    Promise.resolve({
      data: {
        success: true,
        data: url.endsWith("hosting-allowed")
          ? { allowed }
          : url.endsWith("/my/events")
            ? [event]
            : event,
      },
    }),
  );

const inRouter = (ui: React.ReactNode, path = "/", route = "/") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={route} element={ui} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  get.mockReset();
  serve(true);
});

describe("Create", () => {
  const POST = "Write a post";
  const HOST = "Host an event";
  const ASK = "Ask the help desk";

  it.each([
    ["student", [ASK]],
    ["alumni", [POST, HOST, ASK]],
    ["faculty", [POST, HOST, ASK]],
    ["admin", [POST, ASK]],
    [undefined, [ASK]],
  ])("offers %s only what the server accepts", (role, labels) => {
    expect(createItemsFor(role).map((item) => item.label)).toEqual(labels);
  });

  it("is a plain help desk link for students", () => {
    auth.role = "student";
    inRouter(<CreateMenu />);
    expect(screen.getByRole("link", { name: ASK })).toHaveAttribute("href", "/dashboard/queries");
    expect(screen.queryByRole("button", { name: "Create" })).not.toBeInTheDocument();
  });
});

describe("Profile menu", () => {
  it.each([
    ["student", false, false],
    ["alumni", true, true],
    ["faculty", true, true],
    ["admin", true, false],
  ])("%s: My Posts %s, My Events %s", (role, posts, events) => {
    auth.role = role;
    inRouter(<ProfileMenu isOpen onClose={vi.fn()} />);
    expect(!!screen.queryByText("My Posts")).toBe(posts);
    expect(!!screen.queryByText("My Events")).toBe(events);
  });
});

describe("Host an event page", () => {
  it.each(["student", "admin"])("tells %s hosting isn't open to them", (role) => {
    auth.role = role;
    inRouter(<HostEvent />);
    expect(screen.getByText("Hosting is limited for now")).toBeInTheDocument();
    expect(screen.queryByText("event form")).not.toBeInTheDocument();
  });

  it.each(["alumni", "faculty"])("shows %s the form", async (role) => {
    auth.role = role;
    inRouter(<HostEvent />);
    expect(await screen.findByText("event form")).toBeInTheDocument();
  });
});

describe("Editing while hosting is paused", () => {
  beforeEach(() => {
    auth.role = "alumni";
  });

  it("offers Edit and resubmit only while hosting is on", async () => {
    const on = inRouter(<MyEventsPanel />);
    expect(await screen.findByText("Edit and resubmit")).toBeInTheDocument();
    on.unmount();

    serve(false);
    inRouter(<MyEventsPanel />);
    expect(await screen.findByText(/edits are paused too/)).toBeInTheDocument();
    expect(screen.queryByText("Edit and resubmit")).not.toBeInTheDocument();
  });

  it("explains the pause on the edit page instead of showing the form", async () => {
    serve(false);
    inRouter(<EditEvent />, "/events/e1", "/events/:eventId");
    expect(await screen.findByText(/paused event hosting/)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText("event form")).not.toBeInTheDocument());
  });

  it("opens the form when hosting is on", async () => {
    inRouter(<EditEvent />, "/events/e1", "/events/:eventId");
    expect(await screen.findByText("event form")).toBeInTheDocument();
  });
});
