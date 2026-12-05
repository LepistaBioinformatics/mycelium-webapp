import { describe, expect, it } from "vitest";
import {
  countryOptions,
  internationalPhone,
  maskPhone,
  phoneCountry,
  phoneExample,
  type CountryCode,
} from "./phone";

function type(text: string, country: CountryCode): string {
  return [...text].reduce(
    (shown, char) => maskPhone(shown + char, country, shown),
    ""
  );
}

describe("phoneCountry", () => {
  it("uses the account country when it is a known one", () => {
    expect(phoneCountry("PT", "ptBr")).toBe("PT");
  });

  it("guesses from the language when there is no usable country", () => {
    expect(phoneCountry(undefined, "ptBr")).toBe("BR");
    expect(phoneCountry("", "es")).toBe("ES");
    expect(phoneCountry("not-a-country", "en")).toBe("US");
    expect(phoneCountry(null, "fr")).toBe("US");
  });
});

describe("maskPhone", () => {
  it("formats a national number for the country", () => {
    expect(type("11912345678", "BR")).toBe("(11) 91234-5678");
    expect(type("2015550123", "US")).toBe("(201) 555-0123");
    expect(type("612345678", "ES")).toBe("612 34 56 78");
    expect(type("912345678", "PT")).toBe("912 345 678");
  });

  it("follows the country code of a number typed with +", () => {
    expect(type("+5511912345678", "US")).toBe("+55 11 91234 5678");
    expect(type("+12015550123", "BR")).toBe("+1 201 555 0123");
  });

  it("drops letters and stray symbols", () => {
    expect(maskPhone("11abc9+12345678", "BR")).toBe("(11) 91234-5678");
  });

  it("deletes a digit when backspace only removed punctuation", () => {
    let value = type("201", "US");

    for (let i = 0; i < 8 && value !== ""; i += 1) {
      value = maskPhone(value.slice(0, -1), "US", value);
    }

    expect(value).toBe("");
  });
});

describe("internationalPhone", () => {
  it("rewrites a complete national number with its country code", () => {
    expect(internationalPhone("(11) 91234-5678", "BR")).toBe(
      "+55 11 91234 5678"
    );
  });

  it("keeps the country of a number that already has one", () => {
    expect(internationalPhone("+1 201 555 0123", "BR")).toBe("+1 201 555 0123");
  });

  it("leaves incomplete input unchanged", () => {
    expect(internationalPhone("(11) 9", "BR")).toBe("(11) 9");
    expect(internationalPhone("", "BR")).toBe("");
  });
});

describe("phoneExample", () => {
  it("gives a sample the mask itself would produce", () => {
    const example = phoneExample("BR");

    expect(example).not.toBe("");
    expect(maskPhone(example, "BR")).toBe(example);
  });
});

describe("countryOptions", () => {
  it("names countries in the interface language, sorted by name", () => {
    const options = countryOptions("ptBr");
    const names = options.map((option) => option.name);

    expect(options.find((option) => option.code === "BR")?.name).toBe("Brasil");
    expect(options.find((option) => option.code === "DE")?.name).toBe(
      "Alemanha"
    );
    expect(names).toEqual(
      [...names].sort((a, b) => a.localeCompare(b, "pt-BR"))
    );
  });
});
