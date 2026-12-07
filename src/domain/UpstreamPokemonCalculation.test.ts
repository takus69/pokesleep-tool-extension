import PokemonIv from "@upstream/util/PokemonIv";
import PokemonStrength, {
  calculateBerryBurstStrength,
} from "@upstream/util/PokemonStrength";
import { createStrengthParameter } from "@upstream/util/StrengthParameter";
import { describe, expect, it } from "vitest";
import { calculateUpstreamPokemonStrength } from "./UpstreamPokemonCalculation";

describe("calculateUpstreamPokemonStrength", () => {
  it.each([
    "Pikachu",
    "Bulbasaur",
    "Charizard",
    "Foongus",
    "Amoonguss",
    "Misdreavus",
    "Mismagius",
    "Cottonee",
    "Whimsicott",
    "Growlithe (Hisui)",
    "Arcanine (Hisui)",
  ])("projects the official calculation for %s without changing its values", (pokemonName) => {
    const iv = new PokemonIv({ pokemonName, level: 30 });
    const parameter = createStrengthParameter({ level: 0 });
    const official = new PokemonStrength(iv, parameter).calculate();

    expect(calculateUpstreamPokemonStrength(iv, parameter)).toEqual({
      ingredients: official.ingredients.map(({ name, count }) => ({
        name,
        count,
      })),
      totalStrength: official.totalStrength,
      berryTotalStrength: official.berryTotalStrength,
      ingStrength: official.ingStrength,
      skillCount: official.skillCount,
    });
  });

  it("calculates confirmed Hisui skill boosts using the skill week event", () => {
    for (const pokemonName of ["Growlithe (Hisui)", "Arcanine (Hisui)"]) {
      const iv = new PokemonIv({ pokemonName, level: 60, skillLevel: 1 });
      const ordinary = new PokemonStrength(
        iv,
        createStrengthParameter({}),
      ).calculate();
      const parameter = createStrengthParameter({
        event: "super skill week part 4",
      });
      const boosted = new PokemonStrength(iv, parameter).calculate();
      expect(boosted.skillCount).toBeGreaterThan(ordinary.skillCount);
      expect(boosted.skillValuePerTrigger).toBeGreaterThan(
        ordinary.skillValuePerTrigger,
      );
      expect(calculateUpstreamPokemonStrength(iv, parameter).skillCount).toBe(
        boosted.skillCount,
      );
      expect(Number.isFinite(boosted.totalStrength)).toBe(true);
    }
  });

  it("uses official recipe usage and berry burst zone effects", () => {
    const iv = new PokemonIv({ pokemonName: "Charizard", level: 60 });
    const base = createStrengthParameter({});
    const used = createStrengthParameter({
      recipeUsage: { help: 100, draw: 100, plus: 100, magnet: 100 },
    });
    const ordinary = calculateUpstreamPokemonStrength(iv, base);
    const result = calculateUpstreamPokemonStrength(iv, used);
    expect(result.ingStrength).toBeGreaterThan(ordinary.ingStrength ?? 0);
    expect(result.totalStrength).toBe(
      new PokemonStrength(iv, used).calculate().totalStrength,
    );
    const burstIv = new PokemonIv({ pokemonName: "Sceptile", level: 60 });
    const zoned = createStrengthParameter({});
    zoned.berryZone.psychic = 24;
    const team = {
      species: 2,
      members: [{ type: "psychic" as const, level: 60 }],
    };
    const normalBurst = calculateBerryBurstStrength(
      burstIv,
      team,
      base,
      1,
      1,
      "Berry Burst",
    );
    const zoneBurst = calculateBerryBurstStrength(
      burstIv,
      team,
      zoned,
      1,
      1,
      "Berry Burst",
    );
    expect(zoneBurst.members[1].total).toBeGreaterThan(
      normalBurst.members[1].total,
    );
    expect(zoneBurst.members[0].total).toBe(normalBurst.members[0].total);
  });

  it("applies the psychic berry zone only to psychic Pokémon", () => {
    for (const name of ["Espeon", "Pikachu"]) {
      const iv = new PokemonIv({ pokemonName: name, level: 30 });
      const base = createStrengthParameter({});
      const boosted = createStrengthParameter({});
      boosted.berryZone.psychic = 24;
      const ordinary = calculateUpstreamPokemonStrength(iv, base);
      const result = calculateUpstreamPokemonStrength(iv, boosted);
      expect(result.berryTotalStrength).toBe(
        new PokemonStrength(iv, boosted).calculate().berryTotalStrength,
      );
      if (name === "Espeon")
        expect(result.berryTotalStrength).toBeGreaterThan(
          ordinary.berryTotalStrength ?? 0,
        );
      else expect(result.berryTotalStrength).toBe(ordinary.berryTotalStrength);
    }
  });

  it("applies the cooking event's rounded ingredient multiplier to Bulk Up", () => {
    const iv = new PokemonIv({
      pokemonName: "Heracross",
      level: 30,
      skillLevel: 3,
    });
    const parameter = createStrengthParameter({ event: "custom" });
    const ordinary = new PokemonStrength(iv, parameter).calculate();
    parameter.customEventBonus.effects.skillIngredient = 1.25;
    const boosted = new PokemonStrength(iv, parameter).calculate();
    expect(boosted.skillValuePerTrigger).toBe(
      Math.floor(ordinary.skillValuePerTrigger * 1.25),
    );
    expect(boosted.skillValuePerTrigger2).toBe(ordinary.skillValuePerTrigger2);
    expect(calculateUpstreamPokemonStrength(iv, parameter).totalStrength).toBe(
      boosted.totalStrength,
    );
  });
});
