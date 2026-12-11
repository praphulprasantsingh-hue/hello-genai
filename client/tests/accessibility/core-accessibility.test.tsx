import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Dialog from "../../src/components/Dialog";
import FormField from "../../src/components/FormField";
import StatusBadge from "../../src/components/StatusBadge";
import WarningPanel from "../../src/components/WarningPanel";

function DialogHarness() {
  const [open, setOpen] = useState(false);
  return <><button onClick={() => setOpen(true)}>Open review</button><Dialog title="Review report" open={open} onClose={() => setOpen(false)}><label htmlFor="review-note">Review note</label><input id="review-note" /></Dialog></>;
}

describe("core keyboard accessibility", () => {
  it("opens a dialog from the keyboard, focuses its field, closes with Escape, and restores focus", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);
    const trigger = screen.getByRole("button", { name: "Open review" });
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog", { name: "Review report" })).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("textbox", { name: "Review note" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("associates invalid form feedback and announces data status semantically", () => {
    render(<><FormField id="scope" label="Project scope" error="Enter a project key"><input /></FormField><StatusBadge status="Partial" tone="warning" /><WarningPanel title="Source warning">One board is unavailable.</WarningPanel></>);
    expect(screen.getByRole("textbox", { name: "Project scope" })).toHaveAttribute("aria-describedby", "scope-error");
    expect(screen.getByRole("textbox", { name: "Project scope" })).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Partial")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Source warning");
  });
});
