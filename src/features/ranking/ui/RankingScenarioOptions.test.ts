// @vitest-environment jsdom
import { createTheme, ThemeProvider } from "@mui/material";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, expect, it, vi } from "vitest";
import { createRankingScenarioConfig } from "../application/RankingScenarioState";
import { i18n, loadLanguage } from "../upstreamUi";
import RankingScenarioOptions, {
  RankingOptionSummary,
} from "./RankingScenarioOptions";
import { registerRankingTranslations } from "./rankingI18n";

vi.hoisted(() => {
  window.matchMedia = () => ({ matches: true }) as MediaQueryList;
});
beforeAll(async () => {
  await loadLanguage("ja");
  await i18n.changeLanguage("ja");
  registerRankingTranslations("ja");
});
it("shows independent pattern and mythical settings and captures both in the summary", () => {
  const config = createRankingScenarioConfig("all");
  config.mythical = "all";
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      { theme: createTheme() },
      React.createElement(RankingScenarioOptions, {
        config,
        onChange: () => {},
      }),
    ),
  );
  expect(
    Array.from(host.querySelectorAll('[role="combobox"]')).map(
      (e) => e.textContent,
    ),
  ).toContain("AAAのみ");
  expect(
    Array.from(host.querySelectorAll('[role="combobox"]')).map(
      (e) => e.textContent,
    ),
  ).toContain("含める");
  expect(host.textContent).not.toContain("ABC");
  config.ingredientSelection = "all";
  host.innerHTML = renderToStaticMarkup(
    React.createElement(RankingOptionSummary, { config }),
  );
  expect(host.textContent).toContain("すべて");
  expect(host.textContent).toContain("含める");
});
it("preserves the existing berry-purpose pattern and mythical settings", () => {
  const config = createRankingScenarioConfig("berry");
  config.mythical = "same";
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      { theme: createTheme() },
      React.createElement(RankingScenarioOptions, {
        config,
        onChange: () => {},
      }),
    ),
  );
  expect(
    Array.from(host.querySelectorAll('[role="combobox"]')).map(
      (e) => e.textContent,
    ),
  ).toContain("ABC");
  expect(host.textContent).not.toContain("AAAのみ");
});
