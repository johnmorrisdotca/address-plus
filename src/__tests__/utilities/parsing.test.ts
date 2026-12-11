import { describe, expect, test } from "vitest";
import {
  buildRegexFromDict,
  detectCountry,
  normalizeText,
  parseDirectional,
  parseFacility,
  parseParenthetical,
  parsePostalCode,
  parseSecondaryUnit,
  parseStateProvince,
  parseStreetNumber,
  parseStreetType,
} from "../../index";

describe("public address parsing helpers", () => {
  test("matches the longest dictionary key at a word boundary and treats punctuation literally", () => {
    const expression = buildRegexFromDict({ rue: "Rue", "rue (nord)": "Rue (Nord)", "a+b": "A+B" });
    expect(expression.exec("RUE (NORD), Québec")?.[1]).toBe("RUE (NORD)");
    expect(expression.exec("a+b")?.[1]).toBe("a+b");
    expect(expression.test("aab")).toBe(false);
    expect(expression.test("intruer")).toBe(false);
    expect(buildRegexFromDict({ québec: "QC" }, false).exec("QUÉBEC")?.slice(1)).toEqual([]);
    expect(normalizeText("  RUE    DU PORT.  ")).toBe("rue du port");
  });

  test("keeps a fractional house number and returns the untouched line when a number is absent", () => {
    expect(parseStreetNumber("  123   1/2 Main St")).toEqual({ number: "123 1/2", remaining: "Main St" });
    expect(parseStreetNumber("Main St")).toEqual({ number: undefined, remaining: "Main St" });
  });

  test("uses the Canadian street-type table only when requested", () => {
    expect(parseStreetType("Chemin des Pins", "CA")).toEqual({ type: "ch", remaining: "des Pins" });
    expect(parseStreetType("Main Avenue", "CA")).toEqual({ type: "ave", remaining: "Main" });
    expect(parseStreetType("Chemin des Pins")).toEqual({ type: undefined, remaining: "Chemin des Pins" });
    expect(parseStreetType("Main Avenue")).toEqual({ type: "ave", remaining: "Main" });
  });

  test("takes out a whole directional without removing part of a street name", () => {
    expect(parseDirectional("Northwest Main St")).toEqual({ direction: "NW", remaining: "Main St" });
    expect(parseDirectional("Northwood Ave")).toEqual({ direction: undefined, remaining: "Northwood Ave" });
  });

  test("keeps apartment identifiers and entrance notes apart from the street", () => {
    const { secondary, remaining } = parseParenthetical("123 Main St Apt 4B (rear entrance)");
    expect(secondary).toBe("rear entrance");
    expect(parseSecondaryUnit(remaining)).toEqual({
      unit: "Apartment 4B",
      secUnitType: "Apartment",
      secUnitNum: "4B",
      remaining: "123 Main St",
    });
    expect(parseSecondaryUnit("123 Main St apt 4b")).toEqual({
      unit: "Apartment 4b",
      secUnitType: "Apartment",
      secUnitNum: "4b",
      remaining: "123 Main St",
    });
    expect(parseParenthetical("123 Main St")).toEqual({ secondary: undefined, remaining: "123 Main St" });
    expect(parseSecondaryUnit("123 Main St")).toEqual({
      unit: undefined,
      secUnitType: undefined,
      secUnitNum: undefined,
      remaining: "123 Main St",
    });
  });

  test("reads a named facility and leaves a plain street line intact", () => {
    expect(parseFacility("Empire State Building, 350 5th Ave")).toEqual({
      facility: "Empire State Building",
      remaining: ", 350 5th Ave",
    });
    expect(parseFacility("123 Main St")).toEqual({ facility: undefined, remaining: "123 Main St" });
  });

  test("keeps ZIP+4 and infers a Canadian province from a known prefix", () => {
    expect(parsePostalCode("New York NY 10001-1234")).toEqual({
      zip: "10001",
      plus4: "1234",
      remaining: "New York NY",
      detectedCountry: "US",
    });
    expect(parsePostalCode("Toronto ON m5h2n2")).toEqual({
      zip: "M5H 2N2",
      plus4: undefined,
      remaining: "Toronto ON",
      detectedCountry: "CA",
      detectedProvince: "ON",
    });
    expect(parsePostalCode("D5H 2N2")).toEqual({
      zip: "D5H 2N2",
      plus4: undefined,
      remaining: "",
      detectedCountry: "CA",
      detectedProvince: undefined,
    });
    expect(parsePostalCode("Toronto ON M5H 22N")).toEqual({
      zip: undefined,
      plus4: undefined,
      remaining: "Toronto ON M5H 22N",
    });
  });

  test("recognizes a full accented province and protects cached readings from caller edits", () => {
    const text = "Montréal Québec";
    const reading = parseStateProvince(text);
    expect(reading).toEqual({ state: "QC", remaining: "Montréal", detectedCountry: "CA" });
    reading.state = "ON";
    expect(parseStateProvince(text)).toEqual({ state: "QC", remaining: "Montréal", detectedCountry: "CA" });
    expect(parseStateProvince("Montréal")).toEqual({ state: undefined, remaining: "Montréal" });
  });

  test("infers the country from region or postal-code data and leaves an unknown country unset", () => {
    expect(detectCountry({ state: "New York" })).toBe("US");
    expect(detectCountry({ state: "Québec" })).toBe("CA");
    expect(detectCountry({ zip: "10001-1234" })).toBe("US");
    expect(detectCountry({ zip: "M5H 2N2" })).toBe("CA");
    expect(detectCountry({ state: "Unknown", zip: "M5H 2N2" })).toBe("CA");
    expect(detectCountry({ city: "Unknown", zip: "M5H 22N" })).toBeUndefined();
    expect(detectCountry({})).toBeUndefined();
  });
});
