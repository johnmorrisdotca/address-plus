import { expect, test } from "vitest";
import { AddressField, defineField } from "../../element";

test("the auto-registering entry loads on a server without a custom-element registry", async () => {
  const entry = await import("../../element-define");
  expect(entry.AddressField).toBe(AddressField);
  expect(() => entry.defineField()).not.toThrow();
});

test("the default and custom field names share the form behavior and keep existing definitions", () => {
  const definitions = new Map<string, CustomElementConstructor>();
  const registry = {
    get: (name: string) => definitions.get(name),
    define(name: string, elementClass: CustomElementConstructor) {
      if (definitions.has(name)) throw new Error(`${name} is already defined`);
      definitions.set(name, elementClass);
    },
  } satisfies Pick<CustomElementRegistry, "get" | "define">;

  defineField(undefined, registry as CustomElementRegistry);
  defineField("shipping-address", registry as CustomElementRegistry);
  const shipping = registry.get("shipping-address");
  expect(registry.get("address-field")).toBe(AddressField);
  expect(shipping).not.toBe(AddressField);
  expect(shipping?.prototype).toBeInstanceOf(AddressField);

  defineField("shipping-address", registry as CustomElementRegistry);
  expect(registry.get("shipping-address")).toBe(shipping);
});
