import { afterAll, describe, expect, it, vi } from "vitest";

// Just enough of an element for the field to run without a browser.
class FakeElement {
  attributes = new Map<string, string>();
  style = { width: "" };
  isConnected = true;
  ownerDocument = { documentElement: { lang: "en" }, createElement: () => fakeNode() };
  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null;
  }
  hasAttribute(name: string): boolean {
    return this.attributes.has(name);
  }
  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value);
  }
  removeAttribute(name: string): void {
    this.attributes.delete(name);
  }
  attachShadow() {
    return fakeNode();
  }
  closest() {
    return null;
  }
  dispatchEvent(): boolean {
    return true;
  }
}
const fakeNode = () => ({
  value: "",
  textContent: "",
  append: vi.fn(),
  addEventListener: vi.fn(),
  setAttribute: vi.fn(),
  setCustomValidity: vi.fn(),
  checkValidity: () => true,
});

const reportError = vi.fn();
vi.stubGlobal("HTMLElement", FakeElement);
vi.stubGlobal(
  "MutationObserver",
  class {
    observe = vi.fn();
    disconnect = vi.fn();
  },
);
vi.stubGlobal("reportError", reportError);
const { AddressField } = await import("../../element");
afterAll(() => vi.unstubAllGlobals());

const connect = (attributes: Record<string, string>) => {
  const field = new AddressField();
  for (const [name, value] of Object.entries(attributes)) field.setAttribute(name, value);
  return field;
};

describe("The address field", () => {
  it("keeps the address when the caller's onChange throws", () => {
    const field = connect({ value: "123 Main St, Seattle, WA 98101" });
    const failure = new Error("caller");
    field.options = {
      onChange: () => {
        throw failure;
      },
    };
    field.connectedCallback();
    expect(field.address?.number).toBe("123");
    expect(reportError).toHaveBeenCalledWith(failure);
  });
  it("takes no width from a size named toString", () => {
    const field = connect({ size: "toString" });
    field.connectedCallback();
    expect(field.style.width).toBe("");
  });
  it("keeps options set before the element was registered", () => {
    const field = connect({ value: "123 Main St, Seattle, WA 98101" });
    const onChange = vi.fn();
    Object.defineProperty(field, "options", { value: { onChange }, writable: true, configurable: true });
    field.connectedCallback();
    expect(onChange).toHaveBeenCalled();
  });
});
