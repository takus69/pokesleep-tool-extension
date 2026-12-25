import PokemonRp from "@upstream/util/PokemonRp";
import type { PokemonSpCalculationPort } from "./PokemonSpCalculationPort";
export const calculateUpstreamPokemonSp: PokemonSpCalculationPort = (iv) => {
  const result = new PokemonRp(iv).calculate();
  return {
    sp: result.rp,
    berrySp: result.berryRp,
    ingredientSp: result.ingredientRp,
    skillSp: result.skillRp,
  };
};
