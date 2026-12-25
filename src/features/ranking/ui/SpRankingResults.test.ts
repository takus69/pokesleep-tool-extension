// @vitest-environment jsdom

import { createStrengthParameter } from "@upstream/util/StrengthParameter";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, expect, test, vi } from "vitest";
import { i18n, loadLanguage } from "../upstreamUi";
import RankingScenarioResults from "./RankingScenarioResults";
import { registerRankingTranslations } from "./rankingI18n";

vi.hoisted(() => {
  window.matchMedia = () => ({ matches: true }) as MediaQueryList;
});
beforeAll(async () => {
  await loadLanguage("ja");
  await i18n.changeLanguage("ja");
  registerRankingTranslations("ja");
});
test.each([
  ["sp", 1234, "1,234"],
  ["berrySp", 1234.5, "1,234.5"],
] as const)("renders %s with official precision and an environment notice", (metric, value, formatted) => {
  const html = renderToStaticMarkup(
    React.createElement(RankingScenarioResults, {
      result: { entries: [], groups: [{ value, entries: [] }], exclusions: [] },
      comparison: null,
      comparisonIv: null,
      stale: false,
      metric,
      metricLabel: "SP",
      environment: createStrengthParameter({}),
      onAddComparison: () => {},
      onEditComparison: () => {},
      onRemoveComparison: () => {},
    }),
  );
  expect(html).toContain(formatted);
  expect(html).toContain(
    "SPはフィールド・イベント等の計算環境補正を反映しません。",
  );
});
