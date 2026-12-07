// @vitest-environment jsdom

import { PokemonBoxItem } from "@upstream/util/Box/PokemonBox";
import PokemonIv from "@upstream/util/PokemonIv";
import {
  createStrengthParameter,
  saveStrengthParameter,
} from "@upstream/util/StrengthParameter";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ivStateReducer } from "../../../integration/upstreamIvState";
import { loadUpstreamRankingInputs } from "../../../integration/upstreamRankingInputs";
import { rankingWorkspaceViewReducer } from "./RankingWorkspaceState";

const environmentKey = "PstStrenghParam";
const individualKey = "PstIvState";
const boxKey = "PstPokeBox";
const unrelatedKey = "PstUnrelatedFutureState";

function storageSnapshot(): Record<string, string> {
  return Object.fromEntries(
    Array.from({ length: localStorage.length }, (_, index) =>
      localStorage.key(index),
    )
      .filter((key): key is string => key !== null)
      .map((key) => [key, localStorage.getItem(key) ?? ""]),
  );
}

function changedKeys(before: Record<string, string>): string[] {
  const after = storageSnapshot();
  return [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((key) => before[key] !== after[key])
    .sort();
}

function seededState() {
  saveStrengthParameter(createStrengthParameter({ fieldBonus: 10 }));
  const item = new PokemonBoxItem(
    new PokemonIv({ pokemonName: "Venusaur" }),
    "saved",
  );
  localStorage.setItem(boxKey, JSON.stringify([item.serialize()]));
  localStorage.setItem(unrelatedKey, "untouched");
  return loadUpstreamRankingInputs().state;
}

describe("ranking shared-storage contract with the pinned upstream tool", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("refreshes the individual, shared conditions and box without writing storage", () => {
    const state = seededState();
    const current = rankingWorkspaceViewReducer(state, {
      type: "updateIv",
      payload: { iv: new PokemonIv({ pokemonName: "Pikachu" }) },
    });
    ivStateReducer(state, {
      type: "updateIv",
      payload: { iv: new PokemonIv({ pokemonName: "Charizard" }) },
    });
    const before = storageSnapshot();
    const write = vi.spyOn(Storage.prototype, "setItem");

    const latest = loadUpstreamRankingInputs();
    const synchronized = rankingWorkspaceViewReducer(current, {
      type: "syncUpstream",
      payload: latest.state,
    });

    expect(synchronized.pokemonIv.pokemonName).toBe("Charizard");
    expect(synchronized.box.items[0]?.nickname).toBe("saved");
    expect(synchronized.parameter.fieldBonus).toBe(10);
    expect(changedKeys(before)).toEqual([]);
    expect(write).not.toHaveBeenCalled();
  });

  it("preserves the ranking editor selection when only upstream data is refreshed", () => {
    const state = seededState();
    const current = rankingWorkspaceViewReducer(state, {
      type: "updateIv",
      payload: { iv: new PokemonIv({ pokemonName: "Pikachu", level: 30 }) },
    });
    const before = storageSnapshot();
    const refreshed = rankingWorkspaceViewReducer(current, {
      type: "refreshData",
      payload: loadUpstreamRankingInputs().state,
    });
    expect(refreshed.pokemonIv.pokemonName).toBe("Pikachu");
    expect(refreshed.pokemonIv.level).toBe(30);
    expect(refreshed.pokemonIv).not.toBe(current.pokemonIv);
    expect(changedKeys(before)).toEqual([]);
  });

  it("does not save frequency-dialog condition previews", () => {
    const state = seededState();
    const before = storageSnapshot();
    const write = vi.spyOn(Storage.prototype, "setItem");

    const next = rankingWorkspaceViewReducer(state, {
      type: "changeParameter",
      payload: {
        parameter: { ...state.parameter, fieldBonus: 35 },
      },
    });

    expect(next).toBe(state);
    expect(changedKeys(before)).toEqual([]);
    expect(write).not.toHaveBeenCalled();
    expect(localStorage.getItem(boxKey)).toBe(before[boxKey]);
    expect(localStorage.getItem(unrelatedKey)).toBe(before[unrelatedKey]);
  });

  it("keeps comparison edits local without writing upstream storage", () => {
    const state = seededState();
    const before = storageSnapshot();
    const write = vi.spyOn(Storage.prototype, "setItem");
    const iv = new PokemonIv({ pokemonName: "Pikachu", level: 37 });

    const next = rankingWorkspaceViewReducer(state, {
      type: "updateIv",
      payload: { iv },
    });

    expect(next.pokemonIv.pokemonName).toBe("Pikachu");
    expect(changedKeys(before)).toEqual([]);
    expect(write).not.toHaveBeenCalled();
    expect(localStorage.getItem(boxKey)).toBe(before[boxKey]);
    expect(localStorage.getItem(environmentKey)).toBe(before[environmentKey]);
  });

  it("keeps the comparison dialog tab local", () => {
    const state = seededState();
    const before = storageSnapshot();
    const write = vi.spyOn(Storage.prototype, "setItem");

    const next = rankingWorkspaceViewReducer(state, {
      type: "changeLowerTab",
      payload: { index: 1 },
    });

    expect(next.lowerTabIndex).toBe(1);
    expect(changedKeys(before)).toEqual([]);
    expect(write).not.toHaveBeenCalled();
    expect(localStorage.getItem(boxKey)).toBe(before[boxKey]);
  });

  it("selects a box comparison without writing or editing the box", () => {
    const state = seededState();
    const item = state.box.items[0];
    const before = storageSnapshot();
    const write = vi.spyOn(Storage.prototype, "setItem");

    const next = rankingWorkspaceViewReducer(state, {
      type: "selectComparison",
      payload: { id: item.id },
    });

    expect(next.pokemonIv).toBe(item.iv);
    expect(next.selectedItemId).toBe(item.id);
    expect(changedKeys(before)).toEqual([]);
    expect(write).not.toHaveBeenCalled();
  });

  it("ignores box mutation actions from the ranking editor", () => {
    const state = seededState();
    const before = storageSnapshot();
    const write = vi.spyOn(Storage.prototype, "setItem");
    const next = rankingWorkspaceViewReducer(state, {
      type: "addThis",
      payload: { iv: new PokemonIv({ pokemonName: "Pikachu" }) },
    });
    expect(next).toBe(state);
    expect(changedKeys(before)).toEqual([]);
    expect(write).not.toHaveBeenCalled();
  });

  it("tracks the pinned upstream storage schemas used at this boundary", () => {
    const state = seededState();
    ivStateReducer(state, {
      type: "updateIv",
      payload: { iv: state.pokemonIv },
    });

    const individual = JSON.parse(
      localStorage.getItem(individualKey) ?? "null",
    );
    expect(Object.keys(individual).sort()).toEqual([
      "boxDrawerFull",
      "boxDrawerHeight",
      "iv",
      "lowerTabIndex",
      "selectedIv",
      "tabIndex",
    ]);
    expect(typeof individual.iv).toBe("string");
    expect(typeof individual.selectedIv).toBe("string");
    const environment = JSON.parse(
      localStorage.getItem(environmentKey) ?? "null",
    );
    expect(Object.keys(environment).sort()).toEqual([
      "addHelpingBonusEffect",
      "berryBurstTeam",
      "berryZone",
      "customEventBonus",
      "e4eCount",
      "e4eEnergy",
      "event",
      "evolved",
      "expertEffect",
      "favoriteType",
      "fieldBonus",
      "fieldIndex",
      "helpBonusCount",
      "helperBoostLevel",
      "helperBoostSpecies",
      "isEnergyAlwaysFull",
      "isGoodCampTicketSet",
      "latiTwins",
      "level",
      "maxSkillLevel",
      "ncp",
      "ncpLevel",
      "ncpSpin",
      "period",
      "pityProc",
      "recipeBonus",
      "recipeLevel",
      "recipeUsage",
      "recoveryBonusCount",
      "sleepScore",
      "tapFrequencyAsleep",
      "tapFrequencyAwake",
      "teamMember",
      "totalFlags",
    ]);
    expect(Object.keys(environment.customEventBonus.effects).sort()).toEqual([
      "berry",
      "berryBurst",
      "bigBerry",
      "carryLimitAdd",
      "carryLimitMul",
      "dish",
      "dreamShard",
      "energyFromDish",
      "extraIng",
      "fixedAreas",
      "fixedBerries",
      "globalCarryLimitAdd",
      "ingredient",
      "ingredientDraw",
      "ingredientMagnet",
      "potSize",
      "skillIngredient",
      "skillLevel",
      "skillTrigger",
    ]);
    const box = JSON.parse(localStorage.getItem(boxKey) ?? "null");
    expect(box).toEqual([state.box.items[0].serialize()]);
  });
});
