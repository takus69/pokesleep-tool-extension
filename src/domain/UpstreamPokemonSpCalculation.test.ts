import PokemonIv from "@upstream/util/PokemonIv";
import PokemonRp from "@upstream/util/PokemonRp";
import { expect, test } from "vitest";
import { calculateUpstreamPokemonSp } from "./UpstreamPokemonSpCalculation";

test.each([
  "Pikachu",
  "Venusaur",
  "Mew",
  "Riolu (Holiday)",
])("projects official SP for %s", (pokemonName) => {
  const iv = new PokemonIv({
    pokemonName,
    level: 60,
    skillLevel: 3,
    ribbon: 2,
  });
  const result = new PokemonRp(iv).calculate();
  expect(calculateUpstreamPokemonSp(iv)).toEqual({
    sp: result.rp,
    berrySp: result.berryRp,
    ingredientSp: result.ingredientRp,
    skillSp: result.skillRp,
  });
});
