import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import {
  ToolInvocationBadge,
  getToolLabel,
} from "../ToolInvocationBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

// --- getToolLabel ---

test("getToolLabel: str_replace_editor create returns Creating with filename", () => {
  expect(getToolLabel("str_replace_editor", { command: "create", path: "src/components/Button.tsx" })).toBe("Creating Button.tsx");
});

test("getToolLabel: str_replace_editor str_replace returns Editing with filename", () => {
  expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "src/components/Card.tsx" })).toBe("Editing Card.tsx");
});

test("getToolLabel: str_replace_editor insert returns Editing with filename", () => {
  expect(getToolLabel("str_replace_editor", { command: "insert", path: "src/App.tsx" })).toBe("Editing App.tsx");
});

test("getToolLabel: str_replace_editor view returns Reading with filename", () => {
  expect(getToolLabel("str_replace_editor", { command: "view", path: "src/index.tsx" })).toBe("Reading index.tsx");
});

test("getToolLabel: str_replace_editor unknown command falls back to Editing", () => {
  expect(getToolLabel("str_replace_editor", { command: "undo_edit", path: "src/App.tsx" })).toBe("Editing App.tsx");
});

test("getToolLabel: str_replace_editor with no path returns generic message", () => {
  expect(getToolLabel("str_replace_editor", { command: "create" })).toBe("Creating file");
  expect(getToolLabel("str_replace_editor", { command: "str_replace" })).toBe("Editing file");
  expect(getToolLabel("str_replace_editor", { command: "view" })).toBe("Reading file");
});

test("getToolLabel: str_replace_editor extracts filename from nested path", () => {
  expect(getToolLabel("str_replace_editor", { command: "create", path: "src/components/ui/Modal.tsx" })).toBe("Creating Modal.tsx");
});

test("getToolLabel: file_manager rename returns Renaming with both filenames", () => {
  expect(getToolLabel("file_manager", { command: "rename", path: "src/Button.tsx", new_path: "src/components/Button.tsx" })).toBe("Renaming Button.tsx to Button.tsx");
});

test("getToolLabel: file_manager rename with different names", () => {
  expect(getToolLabel("file_manager", { command: "rename", path: "src/Btn.tsx", new_path: "src/Button.tsx" })).toBe("Renaming Btn.tsx to Button.tsx");
});

test("getToolLabel: file_manager rename without new_path returns generic message", () => {
  expect(getToolLabel("file_manager", { command: "rename", path: "src/Button.tsx" })).toBe("Renaming file");
});

test("getToolLabel: file_manager delete returns Deleting with filename", () => {
  expect(getToolLabel("file_manager", { command: "delete", path: "src/OldComponent.tsx" })).toBe("Deleting OldComponent.tsx");
});

test("getToolLabel: file_manager delete with no path returns generic message", () => {
  expect(getToolLabel("file_manager", { command: "delete" })).toBe("Deleting file");
});

test("getToolLabel: unknown tool returns toolName as fallback", () => {
  expect(getToolLabel("some_other_tool", { command: "run" })).toBe("some_other_tool");
});

// --- ToolInvocationBadge component ---

function makeInvocation(
  overrides: Partial<ToolInvocation> & Pick<ToolInvocation, "state">
): ToolInvocation {
  const base = {
    toolCallId: "test-id",
    toolName: "str_replace_editor",
    args: { command: "create", path: "src/App.tsx" },
  };
  return { ...base, ...overrides } as ToolInvocation;
}

test("ToolInvocationBadge renders friendly label", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation({ state: "result", result: "ok" })}
    />
  );
  expect(screen.getByText("Creating App.tsx")).toBeDefined();
});

test("ToolInvocationBadge shows done indicator when state is result", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation({ state: "result", result: "ok" })}
    />
  );
  expect(screen.getByTestId("tool-done-indicator")).toBeDefined();
  expect(container.querySelector("[data-testid='tool-loading-indicator']")).toBeNull();
});

test("ToolInvocationBadge shows loading indicator when state is call", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation({ state: "call" })}
    />
  );
  expect(screen.getByTestId("tool-loading-indicator")).toBeDefined();
  expect(container.querySelector("[data-testid='tool-done-indicator']")).toBeNull();
});

test("ToolInvocationBadge shows loading indicator when state is partial-call", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation({ state: "partial-call" })}
    />
  );
  expect(screen.getByTestId("tool-loading-indicator")).toBeDefined();
});

test("ToolInvocationBadge renders file_manager delete label", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation({
        state: "result",
        result: "ok",
        toolName: "file_manager",
        args: { command: "delete", path: "src/OldComponent.tsx" },
      })}
    />
  );
  expect(screen.getByText("Deleting OldComponent.tsx")).toBeDefined();
});

test("ToolInvocationBadge renders file_manager rename label", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation({
        state: "call",
        toolName: "file_manager",
        args: { command: "rename", path: "src/Old.tsx", new_path: "src/New.tsx" },
      })}
    />
  );
  expect(screen.getByText("Renaming Old.tsx to New.tsx")).toBeDefined();
});

test("ToolInvocationBadge falls back to toolName for unknown tools", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation({
        state: "result",
        result: "ok",
        toolName: "unknown_tool",
        args: {},
      })}
    />
  );
  expect(screen.getByText("unknown_tool")).toBeDefined();
});
