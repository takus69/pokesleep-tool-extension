import type PokemonIv from "@upstream/util/PokemonIv";
export interface PokemonSpCalculationResult {
  sp: number;
  berrySp: number;
  ingredientSp: number;
  skillSp: number;
}
export type PokemonSpCalculationPort = (
  iv: PokemonIv,
) => PokemonSpCalculationResult;
