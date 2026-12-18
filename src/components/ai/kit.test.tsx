import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/shadcn/ui/alert-dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/ui/popover";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/ui/tabs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnnouncerProvider } from "@/components/ai/Announcer";
import { Button } from "@/components/shadcn/ui/button";
import { Stepper } from ".";

afterEach(() => {
  vi.useRealTimers();
});

describe("Button", () => {
  it("keeps its label while loading, and cannot be pressed twice", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Prepare answers
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Prepare answers" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

function TabsHarness() {
  const [tab, setTab] = useState<"req" | "gaps" | "guide">("req");
  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as "req" | "gaps" | "guide")}>
      <TabsList variant="line" aria-label="Route detail">
        <TabsTrigger value="req" className="flex-none px-3">
          Requirements
        </TabsTrigger>
        <TabsTrigger value="gaps" className="flex-none px-3">
          Gaps
        </TabsTrigger>
        <TabsTrigger value="guide" className="flex-none px-3">
          Guide
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("moves with arrow keys and keeps only the active tab in the tab order", async () => {
    const user = userEvent.setup();
    render(<TabsHarness />);
    const first = screen.getByRole("tab", { name: "Requirements" });
    await user.click(first);
    await user.keyboard("{ArrowRight}");
    const gaps = screen.getByRole("tab", { name: /Gaps/ });
    expect(gaps).toHaveAttribute("aria-selected", "true");
    expect(gaps).toHaveFocus();
    expect(first).toHaveAttribute("tabindex", "-1");
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Guide" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowRight}");
    expect(first).toHaveAttribute("aria-selected", "true"); // wraps
  });
});

function DialogHarness({ onConfirm }: { onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Switch destination
      </button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent aria-describedby={undefined}>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive your Canada pipeline?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={onConfirm}>
              Archive and switch
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

describe("AlertDialog (confirm)", () => {
  it("opens as a modal, closes on Escape, and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<DialogHarness onConfirm={() => {}} />);
    const trigger = screen.getByRole("button", { name: "Switch destination" });
    await user.click(trigger);
    expect(
      screen.getByRole("alertdialog", { name: "Archive your Canada pipeline?" }),
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("names the destructive action", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<DialogHarness onConfirm={onConfirm} />);
    await user.click(screen.getByRole("button", { name: "Switch destination" }));
    await user.click(screen.getByRole("button", { name: "Archive and switch" }));
    expect(onConfirm).toHaveBeenCalled();
  });
});

describe("Popover", () => {
  it("closes on Escape and gives focus back to its trigger", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger asChild>
          <button type="button">Germany</button>
        </PopoverTrigger>
        <PopoverContent aria-label="Destination">
          <button type="button">Compare all 7</button>
        </PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Germany" });
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Compare all 7" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });
});

function ToastButton({ onUndo }: { onUndo: () => void }) {
  return (
    <button
      type="button"
      onClick={() => toast("To-do ticked", { action: { label: "Undo", onClick: onUndo } })}
    >
      Tick
    </button>
  );
}

describe("Toast (Sonner)", () => {
  const renderToast = (onUndo = vi.fn()) =>
    render(
      <AnnouncerProvider>
        <ToastButton onUndo={onUndo} />
      </AnnouncerProvider>,
    );

  it("offers Undo and runs it", async () => {
    const onUndo = vi.fn();
    renderToast(onUndo);
    fireEvent.click(screen.getByRole("button", { name: "Tick" }));
    fireEvent.click(await screen.findByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByText("To-do ticked")).not.toBeInTheDocument());
  });

  it("leaves after 5 seconds, but not while hovered", () => {
    vi.useFakeTimers();
    renderToast();
    fireEvent.click(screen.getByRole("button", { name: "Tick" }));
    act(() => vi.advanceTimersByTime(1)); // Sonner renders on the next tick
    const item = screen.getByText("To-do ticked").closest("li") as HTMLElement;
    fireEvent.mouseEnter(item);
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByText("To-do ticked")).toBeInTheDocument();
    fireEvent.mouseLeave(item);
    act(() => vi.advanceTimersByTime(6_000));
    expect(screen.queryByText("To-do ticked")).not.toBeInTheDocument();
  });
});

describe("Stepper", () => {
  it("says where you are and how long is left", () => {
    render(<Stepper steps={["Welcome", "Upload", "Questions"]} current={1} minutesLeft={6} />);
    expect(screen.getByText("Step 2 of 3")).toBeInTheDocument();
    expect(screen.getByText(/about 6 minutes left/)).toBeInTheDocument();
    expect(screen.getByText(/Upload/).closest("li")).toHaveAttribute("aria-current", "step");
  });
});
