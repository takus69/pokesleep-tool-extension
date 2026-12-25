import PokemonIv from "@upstream/util/PokemonIv";
import PokemonRp from "@upstream/util/PokemonRp";
import { createStrengthParameter } from "@upstream/util/StrengthParameter";
import { expect, test, vi } from "vitest";
import {
  decodeRankingScenarioSettings,
  encodeRankingScenarioSettings,
} from "../application/RankingScenarioPersistence";
import {
  createRankingScenarioConfig,
  createRankingScenarioSettings,
  rankingScenarioPurposes,
} from "../application/RankingScenarioState";
import {
  calculateRankingScenarioAsync,
  evaluateRankingComparison,
  rankingScenarioMetrics,
} from "./RankingScenario";

const environment = createStrengthParameter({});
test("offers total SP everywhere and only relevant components", () => {
  const expected = {
    traits: ["berrySp", "ingredientSp", "skillSp", "sp"],
    ingredients: ["ingredientSp", "sp"],
    berry: ["berrySp", "sp"],
    ingredient: ["ingredientSp", "sp"],
    skill: ["skillSp", "sp"],
    field: ["berrySp", "sp"],
    all: ["berrySp", "ingredientSp", "skillSp", "sp"],
  };
  for (const purpose of rankingScenarioPurposes)
    expect(
      rankingScenarioMetrics[purpose].filter(
        (m) => m === "sp" || m.endsWith("Sp"),
      ),
    ).toEqual(expected[purpose]);
});

test.each([
  "sp",
  "berrySp",
  "ingredientSp",
  "skillSp",
] as const)("evaluates %s using official SP independently of environment", (target) => {
  const config = { ...createRankingScenarioConfig("traits"), target };
  const iv = new PokemonIv({
    pokemonName: "Venusaur",
    level: 60,
    skillLevel: 3,
  });
  const result = new PokemonRp(iv).calculate();
  const expected = {
    sp: result.rp,
    berrySp: result.berryRp,
    ingredientSp: result.ingredientRp,
    skillSp: result.skillRp,
  }[target];
  const energy = vi.fn(() => {
    throw Error("must not use energy calculation");
  });
  const changed = createStrengthParameter({
    fieldIndex: 1,
    fieldBonus: 50,
    event: "custom",
    period: 168,
  });
  for (const env of [environment, changed])
    expect(evaluateRankingComparison(iv, config, env, energy)).toEqual({
      status: "positive",
      value: expected,
    });
  expect(energy).not.toHaveBeenCalled();
});

test("preserves SP-specific bonus candidates and their different values", async () => {
  const config = {
    ...createRankingScenarioConfig("traits"),
    target: "sp" as const,
    pokemonName: "Pikachu",
    level: 10,
  };
  const result = await calculateRankingScenarioAsync(config, environment);
  const candidates = result.entries.filter(
    (e) => e.iv.nature.name === "Bashful",
  );
  const bonus = candidates.find((e) =>
    e.iv.activeSubSkills.some((s) => s.name === "Dream Shard Bonus"),
  );
  const plain = candidates.find((e) => e.iv.activeSubSkills.length === 0);
  expect(bonus).toBeDefined();
  expect(plain).toBeDefined();
  expect(bonus?.value).toBeGreaterThan(plain?.value ?? Infinity);
  for (const entry of candidates)
    expect(entry.value).toBe(new PokemonRp(entry.iv).calculate().rp);
  expect(
    candidates.some((e) =>
      e.iv.activeSubSkills.some((s) => s.name === "Skill Level Up M"),
    ),
  ).toBe(true);
});

test("SP settings round-trip and old defaults stay unchanged", () => {
  const defaults = createRankingScenarioSettings();
  const old = encodeRankingScenarioSettings(defaults);
  expect(decodeRankingScenarioSettings(old)).toEqual(defaults);
  for (const purpose of rankingScenarioPurposes)
    for (const target of rankingScenarioMetrics[purpose]) {
      const settings = createRankingScenarioSettings();
      settings.purpose = purpose;
      settings.configs[purpose].target = target;
      expect(
        decodeRankingScenarioSettings(encodeRankingScenarioSettings(settings))
          .configs[purpose].target,
      ).toBe(target);
    }
});

test("keeps full ingredient SP in specific-ingredient search and rejects unknown data", () => {
  const iv = new PokemonIv({ pokemonName: "Venusaur", level: 60 });
  const config = {
    ...createRankingScenarioConfig("ingredient"),
    target: "ingredientSp" as const,
    ingredient: "honey" as const,
  };
  const result = evaluateRankingComparison(iv, config, environment);
  expect(result).toEqual({
    status: "positive",
    value: new PokemonRp(iv).calculate().ingredientRp,
  });
  const invalid = iv.clone({ pokemonName: "Mew" });
  expect(evaluateRankingComparison(invalid, config, environment).status).toBe(
    "uncalculable",
  );
});

test("SP ingredient candidates ignore event-only ingredient drops", async () => {
  const config = {
    ...createRankingScenarioConfig("ingredient"),
    target: "sp" as const,
    ingredient: "apple" as const,
    level: 10,
  };
  const boosted = createStrengthParameter({ event: "custom", period: 24 });
  boosted.customEventBonus.effects.extraIng = "apple";
  const base = await calculateRankingScenarioAsync(config, environment);
  const extra = await calculateRankingScenarioAsync(config, boosted);
  expect(extra.entries.map((e) => [e.id, e.value])).toEqual(
    base.entries.map((e) => [e.id, e.value]),
  );
  expect(extra.entries.every((e) => e.iv.ingredient1.name === "apple")).toBe(
    true,
  );
});
