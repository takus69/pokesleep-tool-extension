// @vitest-environment jsdom

import { LocalBoxRepository } from "@upstream/util/Box/LocalBoxRepository";
import { PokemonBoxItem } from "@upstream/util/Box/PokemonBox";
import Nature from "@upstream/util/Nature";
import PokemonIv from "@upstream/util/PokemonIv";
import {
  createStrengthParameter,
  saveStrengthParameter,
} from "@upstream/util/StrengthParameter";
import { beforeEach, describe, expect, it } from "vitest";
import {
  loadUpstreamRankingInputs,
  readRawRankingEnvironment,
} from "./upstreamRankingInputs";

describe("loadUpstreamRankingInputs", () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = "";
  });

  it("reads Hisui form and recipe usage without rewriting native storage", () => {
    const iv = new PokemonIv({ pokemonName: "Arcanine (Hisui)", level: 60 });
    expect(PokemonIv.deserialize(iv.serialize()).pokemon.name).toBe(
      "Arcanine (Hisui)",
    );
    localStorage.setItem("PstIvState", JSON.stringify({ iv: iv.serialize() }));
    saveStrengthParameter(
      createStrengthParameter({
        recipeBonus: 82,
        recipeUsage: { help: 25, draw: 50, plus: 75, magnet: 100 },
      }),
    );
    const before = { ...localStorage };
    const loaded = loadUpstreamRankingInputs(true);
    expect(loaded.state.pokemonIv.pokemon.name).toBe("Arcanine (Hisui)");
    expect(loaded.state.parameter.recipeBonus).toBe(82);
    expect(loaded.state.parameter.recipeUsage).toEqual({
      help: 25,
      draw: 50,
      plus: 75,
      magnet: 100,
    });
    expect({ ...localStorage }).toEqual(before);
  });

  it("reads mint, favorite attributes and fractional periods without rewriting storage", () => {
    const iv = new PokemonIv({
      pokemonName: "Whimsicott",
      nature: new Nature("Modest").withMint(true),
    });
    const item = new PokemonBoxItem(iv, "favorite").withFavorites(3);
    localStorage.setItem("PstPokeBox", JSON.stringify([item.serialize()]));
    localStorage.setItem("PstIvState", JSON.stringify({ iv: iv.serialize() }));
    saveStrengthParameter(
      createStrengthParameter({ period: 1.5, fieldBonus: 100 }),
    );
    const before = { ...localStorage };
    const loaded = loadUpstreamRankingInputs(true);
    expect(loaded.state.pokemonIv.nature.mint).toBe(true);
    expect(loaded.state.box.items[0]?.iv.nature.mint).toBe(true);
    expect(loaded.state.box.items[0]?.favorites).toBe(3);
    expect(loaded.state.parameter.period).toBe(1.5);
    expect(loaded.state.parameter.fieldBonus).toBe(100);
    expect({ ...localStorage }).toEqual(before);
  });

  it("uses a newer native IV save instead of a stale shared URL hash", () => {
    const sharedIv = new PokemonIv({ pokemonName: "Venusaur" });
    const editedIv = new PokemonIv({ pokemonName: "Pikachu" });
    window.location.hash = `#p=${sharedIv.serialize()}`;

    const initial = loadUpstreamRankingInputs();
    expect(initial.state.pokemonIv.pokemonName).toBe("Venusaur");

    localStorage.setItem(
      "PstIvState",
      JSON.stringify({ iv: editedIv.serialize() }),
    );
    const refreshed = loadUpstreamRankingInputs(true);
    expect(refreshed.state.pokemonIv.pokemonName).toBe("Pikachu");
    expect(refreshed.ivStorageRaw).toBe(localStorage.getItem("PstIvState"));
    expect(loadUpstreamRankingInputs(true).state.pokemonIv.pokemonName).toBe(
      "Pikachu",
    );
  });

  it("reads fresh upstream environment and box snapshots without writing", () => {
    saveStrengthParameter(createStrengthParameter({ fieldBonus: 10 }));
    const firstItem = new PokemonBoxItem(
      new PokemonIv({ pokemonName: "Venusaur" }),
      "first",
    );
    localStorage.setItem("PstPokeBox", JSON.stringify([firstItem.serialize()]));

    const first = loadUpstreamRankingInputs();
    expect(first.state.parameter.fieldBonus).toBe(10);
    expect(first.state.box.items[0]?.nickname).toBe("first");
    expect(first.boxSortConfig.sort).toBe("level");

    saveStrengthParameter(createStrengthParameter({ fieldBonus: 25 }));
    const secondItem = new PokemonBoxItem(
      new PokemonIv({ pokemonName: "Pikachu" }),
      "latest",
    );
    localStorage.setItem(
      "PstPokeBox",
      JSON.stringify([secondItem.serialize()]),
    );
    localStorage.setItem(
      "PstPokemonBoxParam",
      JSON.stringify({ sort: "name", descending: false }),
    );
    const before = { ...localStorage };

    const second = loadUpstreamRankingInputs();

    expect(second.state.parameter.fieldBonus).toBe(25);
    expect(second.state.box.items).toHaveLength(1);
    expect(second.state.box.items[0]?.nickname).toBe("latest");
    expect(second.boxSortConfig.sort).toBe("name");
    expect(second.boxSortConfig.descending).toBe(false);
    expect({ ...localStorage }).toEqual(before);
  });

  it("fails closed for malformed upstream box data", () => {
    localStorage.setItem("PstPokeBox", "{");
    expect(() => loadUpstreamRankingInputs()).toThrow();
  });

  it("matches the official local box decoder, preserving attributes without writes", async () => {
    const item = new PokemonBoxItem(
      new PokemonIv({ pokemonName: "Pikachu" }),
      "favorite",
      "f",
    );
    const raw = JSON.stringify([item.serialize(), "invalid!", 123]);
    localStorage.setItem("PstPokeBox", raw);
    localStorage.setItem(
      "PstIvTeams",
      JSON.stringify({ teamIndex: 1, teams: [] }),
    );
    const before = { ...localStorage };
    const official = await new LocalBoxRepository().load();
    const snapshot = loadUpstreamRankingInputs();
    expect(snapshot.state.box.items.map((entry) => entry.serialize())).toEqual(
      official.items.map((entry) => entry.serialize()),
    );
    expect(snapshot.state.boxStatus).toBe("ready");
    expect(snapshot.state.teamIndex).toBe(1);
    expect({ ...localStorage }).toEqual(before);
  });

  it("rejects an unknown box container rather than presenting an empty snapshot", () => {
    localStorage.setItem("PstPokeBox", JSON.stringify({ items: [] }));
    expect(() => loadUpstreamRankingInputs()).toThrow("must be an array");
  });

  it("fingerprints unknown events without ranking-only overrides", () => {
    const first = readRawRankingEnvironment(
      JSON.stringify({ event: "future-event", level: 10, fieldIndex: 1 }),
    );
    const second = readRawRankingEnvironment(
      JSON.stringify({ fieldIndex: 1, level: 100, event: "future-event" }),
    );

    expect(first).toEqual(second);
    expect(first.rawEvent).toBe("future-event");
  });

  it("reports an event that the active calculation data does not know", () => {
    localStorage.setItem(
      "PstStrenghParam",
      JSON.stringify({ event: "future-event" }),
    );

    expect(loadUpstreamRankingInputs().unsupportedEvent).toBe("future-event");
  });
});
