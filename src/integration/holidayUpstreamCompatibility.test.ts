import { readFileSync } from "node:fs";
import { getEventBonusIfTarget } from "@upstream/data/events";
import PokemonIv from "@upstream/util/PokemonIv";
import PokemonStrength, {
  createStrengthParameter,
} from "@upstream/util/PokemonStrength";
import { beforeEach, expect, it } from "vitest";
import { calculateUpstreamPokemonStrength } from "../domain/UpstreamPokemonCalculation";
import { createRankingScenarioConfig } from "../features/ranking/application/RankingScenarioState";
import { calculateRankingScenarioAsync } from "../features/ranking/domain/RankingScenario";
import event from "../vendor/upstream-data/event.json";
import pokemon from "../vendor/upstream-data/pokemon.json";
import {
  applyUpstreamDataPack,
  validateUpstreamDataPack,
} from "./upstreamDataPack";
import {
  decodeUpstreamPokemonIconSource,
  validateUpstreamPokemonIcons,
} from "./upstreamPokemonIcons";

const pendingNames = ["Riolu (Holiday)", "Snom", "Frosmoth"];
beforeEach(() =>
  applyUpstreamDataPack(validateUpstreamDataPack(pokemon, event), "bundled", 0),
);
it("excludes the three real announcement placeholders without losing confirmed Pokemon or the event", async () => {
  const pack = validateUpstreamDataPack(pokemon, event);
  expect(pack.issues).toEqual(
    pendingNames.map((name) => ({
      kind: "pokemon",
      name,
      reason: "unsupported specialty",
    })),
  );
  for (const name of pendingNames) {
    expect(pokemon.find((p) => p.name === name)).toMatchObject({
      specialty: "unknown",
      skill: "unknown",
      frequency: 0,
    });
    expect(pack.pokemon.some((p) => p.name === name)).toBe(false);
  }
  expect(pack.pokemon.some((p) => p.name === "Arcanine (Hisui)")).toBe(true);
  const result = await calculateRankingScenarioAsync(
    { ...createRankingScenarioConfig("field"), includeUnevolved: true },
    createStrengthParameter({ fieldIndex: 0, event: "holiday 2026" }),
    { strengthCalculator: () => ({ ingredients: [], berryTotalStrength: 10 }) },
  );
  expect(result.entries.length).toBeGreaterThan(0);
  expect(
    result.entries.some((e) => pendingNames.includes(e.iv.pokemonName)),
  ).toBe(false);
});
it("accepts holiday dates and applies ice bonuses through the official calculator", () => {
  const pack = validateUpstreamDataPack(pokemon, event);
  expect(pack.bonus.find((e) => e.name === "holiday 2026")).toMatchObject({
    start: "2026-12-21T04:00:00",
    end: "2026-12-28T04:00:00",
    target: { type: ["ice"] },
    effects: {
      ingredient: 1,
      skillTrigger: 1.25,
      skillLevel: 3,
      dreamShard: 2,
      fixedBerries: ["ice", null, null],
      fixedAreas: [0, 7],
    },
  });
  const parameter = createStrengthParameter({
    event: "holiday 2026",
    fieldIndex: -1,
    level: 0,
  });
  const ice = new PokemonIv({
    pokemonName: "Glaceon",
    level: 60,
    skillLevel: 1,
  });
  const other = new PokemonIv({
    pokemonName: "Raichu",
    level: 60,
    skillLevel: 1,
  });
  expect(
    getEventBonusIfTarget(
      parameter.event,
      parameter.customEventBonus,
      ice.pokemon,
    ),
  ).toMatchObject({ ingredient: 1, skillTrigger: 1.25, skillLevel: 3 });
  expect(
    getEventBonusIfTarget(
      parameter.event,
      parameter.customEventBonus,
      other.pokemon,
    ),
  ).toMatchObject({ ingredient: 0, skillTrigger: 1, skillLevel: 0 });
  for (const iv of [ice, other]) {
    const result = calculateUpstreamPokemonStrength(iv, parameter);
    const official = new PokemonStrength(iv, parameter).calculate();
    expect(result.ingStrength).toBe(official.ingStrength);
    expect(result.skillCount).toBe(official.skillCount);
    expect(result.totalStrength).toBe(official.totalStrength);
  }
  expect(
    calculateUpstreamPokemonStrength(ice, parameter).skillCount,
  ).toBeGreaterThan(
    calculateUpstreamPokemonStrength(ice, { ...parameter, event: "none" })
      .skillCount ?? 0,
  );
});
it("includes announced names and both icon palettes without accepting placeholder calculations", () => {
  const parsed = decodeUpstreamPokemonIconSource(
    readFileSync(
      "vendor/pokesleep-tool/src/ui/IvCalc/PokemonIconData.ts",
      "utf8",
    ),
  );
  const icons = validateUpstreamPokemonIcons(
    parsed,
    pokemon as Parameters<typeof validateUpstreamPokemonIcons>[1],
  );
  for (const id of [447 + (2 << 12), 872, 873]) {
    expect(icons[id]?.normalPallet.length).toBeGreaterThan(0);
    expect(icons[id]?.shinyPallet.length).toBeGreaterThan(0);
  }
  for (const lang of ["en", "ja", "ko", "zh-CN", "zh-TW"]) {
    const names = JSON.parse(
      readFileSync(
        `vendor/pokesleep-tool/src/i18n/${lang}/pokemons.json`,
        "utf8",
      ),
    );
    for (const name of pendingNames)
      expect(typeof names.pokemons[name]).toBe("string");
  }
});
