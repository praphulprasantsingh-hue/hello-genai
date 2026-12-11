import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import DataTable from "../src/components/DataTable";
import Dialog from "../src/components/Dialog";
import EmptyState from "../src/components/EmptyState";
import FormField from "../src/components/FormField";
import StatusBadge from "../src/components/StatusBadge";
import WarningPanel from "../src/components/WarningPanel";

describe("shared components", () => {
  it("renders an accessible empty table state", () => {
    render(<DataTable caption="Reports" columns={[]} rows={[]} getRowKey={() => ""} />);
    expect(screen.getByRole("status")).toHaveTextContent("No rows");
  });
  it("labels table headings and rows", () => {
    render(<DataTable caption="People" columns={[{ key: "name", header: "Name", render: (row: { name: string }) => row.name }]} rows={[{ name: "Sam" }]} getRowKey={(row) => row.name} />);
    expect(screen.getByRole("table", { name: "People" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Sam" })).toBeInTheDocument();
  });
  it("associates help and error messages with the input", () => {
    render(<FormField id="project" label="Project" hint="Jira key" error="Required"><input /></FormField>);
    expect(screen.getByLabelText("Project")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Project")).toHaveAttribute("aria-describedby", "project-hint project-error");
  });
  it("closes a dialog with Escape and exposes modal title", async () => {
    const onClose = vi.fn();
    render(<Dialog title="Confirm" open onClose={onClose}><p>Proceed?</p></Dialog>);
    expect(screen.getByRole("dialog", { name: "Confirm" })).toHaveAttribute("aria-modal", "true");
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });
  it("traps keyboard focus inside the modal", async () => {
    render(<Dialog title="Keyboard" open onClose={() => undefined} confirmLabel="Confirm" onConfirm={() => undefined}><input aria-label="Note" /></Dialog>);
    const cancel = screen.getByRole("button", { name: "Cancel" });
    const confirm = screen.getByRole("button", { name: "Confirm" });
    expect(screen.getByLabelText("Note")).toHaveFocus();
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(confirm).toHaveFocus();
    await userEvent.keyboard("{Tab}");
    expect(screen.getByLabelText("Note")).toHaveFocus();
  });
  it("renders status, warning, and empty state semantics", () => {
    render(<><StatusBadge status="Ready" tone="success" /><WarningPanel title="Partial">Some fields are missing.</WarningPanel><EmptyState title="Nothing here">No data.</EmptyState></>);
    expect(screen.getByText("Ready")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Partial");
    expect(screen.getByRole("region", { name: "Nothing here" })).toBeInTheDocument();
  });
});
