import { createInstance } from "i18next";
import { expect, it } from "vitest";

it("does not mutate inherited built-ins during a deep resource merge", async () => {
  const inherited = Object.prototype.hasOwnProperty;
  const descriptor = Object.getOwnPropertyDescriptor(inherited, "call");
  const instance = createInstance();
  try {
    await instance.init({ lng: "en", resources: { en: { translation: {} } } });
    instance.addResourceBundle(
      "en",
      "translation",
      { hasOwnProperty: { call: "corrupted" } },
      true,
      true,
    );
    expect(inherited.call).toBe(Function.prototype.call);
    expect(inherited.call({ valid: true }, "valid")).toBe(true);
  } finally {
    if (descriptor) Object.defineProperty(inherited, "call", descriptor);
    else Reflect.deleteProperty(inherited, "call");
  }
});
