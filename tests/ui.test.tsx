import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { StoreProvider } from "@/context/StoreProvider";
import { AuthModal } from "@/components/AuthModal";
import { ListingDetailClient } from "@/components/ListingDetailClient";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/listings/kb-01",
  useSearchParams: () => new URLSearchParams(),
}));

describe("key UI interactions (AC6, AC7, AC15)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });

  it("reveals seller contact phone on detail page without login (AC4, AC6)", () => {
    render(
      <StoreProvider>
        <ListingDetailClient id="kb-01" />
        <AuthModal />
      </StoreProvider>
    );

    const contactButtons = screen.getAllByRole("button", { name: "اطلاعات تماس" });
    fireEvent.click(contactButtons[0]);

    expect(screen.getByText("0911-123-4501")).toBeInTheDocument();
  });

  it("allows quick demo sign-in and submitting a rated comment (AC7, AC15)", () => {
    render(
      <StoreProvider>
        <ListingDetailClient id="kb-01" />
        <AuthModal />
      </StoreProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "ورود و ثبت دیدگاه" }));
    fireEvent.click(screen.getByRole("button", { name: "ورود سریع آزمایشی" }));

    fireEvent.click(screen.getByRole("button", { name: "۴ ستاره" }));
    fireEvent.change(screen.getByLabelText("متن دیدگاه"), {
      target: { value: "بسیار خوشمزه و تازه بود." },
    });
    fireEvent.click(screen.getByRole("button", { name: "ثبت دیدگاه" }));

    expect(screen.getByText("بسیار خوشمزه و تازه بود.")).toBeInTheDocument();
  });
});
