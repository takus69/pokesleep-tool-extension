import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  type IngredientName,
  IngredientNames,
  type PokemonType,
  PokemonTypes,
} from "@upstream/data/pokemons";
import { type MainSkillName, MainSkillNames } from "@upstream/util/MainSkill";
import type PokemonIv from "@upstream/util/PokemonIv";
import {
  getCurrentFavoriteBerries,
  type StrengthParameter,
} from "@upstream/util/PokemonStrength";
import { useTranslation } from "react-i18next";
import type { RankingScenarioStorage } from "../application/RankingScenarioPersistence";
import { rankingScenarioPurposes } from "../application/RankingScenarioState";
import {
  isSpMetric,
  type RankingScenarioConfig,
  type RankingScenarioMetric,
  type RankingScenarioPurpose,
  rankingScenarioMetrics,
  validateRankingScenario,
} from "../domain/RankingScenario";
import RankingScenarioOptions, {
  RankingOptionSummary,
} from "../ui/RankingScenarioOptions";
import RankingScenarioResults from "../ui/RankingScenarioResults";
import { IngredientIcon, type IvState } from "../upstreamUi";
import DynamicRankingPokemonSelect from "./DynamicRankingPokemonSelect";
import {
  getRankingResultSubjects,
  type RankingResultSubject,
} from "./RankingResultSubject";
import useRankingScenario from "./useRankingScenario";
import { useUpstreamDataRefresh } from "./useUpstreamDataRefresh";

const key = (value: string) => `ranking.scenario.${value}`;
const subjectTranslationKeys: Record<RankingResultSubject["kind"], string> = {
  pokemon: "pokemons",
  berry: "types",
  skill: "skills",
  ingredient: "ingredients",
};
const metricKeys: Record<RankingScenarioMetric, string> = {
  specificIngredientCount: "ranking target specific ingredient count",
  ingredientStrength: "ranking target ingredient strength",
  berryStrength: "ranking target berry strength",
  skillCount: "ranking target skill count",
  totalStrength: "ranking target total strength",
  sp: "ranking target sp",
  berrySp: "ranking target berry sp",
  ingredientSp: "ranking target ingredient sp",
  skillSp: "ranking target skill sp",
};

const metricNoteKeys: Partial<Record<RankingScenarioMetric, string>> = {
  specificIngredientCount: "metric note specific ingredient count",
  ingredientStrength: "metric note ingredient strength",
  skillCount: "metric note skill count",
};

export function RankingEnvironmentSummary({
  parameter,
}: {
  parameter: StrengthParameter;
}) {
  const { t } = useTranslation();
  const berries = getCurrentFavoriteBerries(parameter).types;
  const periodKeys: Record<number, string> = {
    0: "whistle",
    1: "1hour",
    3: "3hours",
    8: "8hours",
    16: "16hours",
    24: "1day",
    168: "1week",
    [-10]: "help x10",
    [-30]: "help x30",
    [-100]: "help x100",
  };
  const tap = (value: number) =>
    value === 0
      ? t("none")
      : value === 1
        ? t("every minute")
        : t("hour2", { count: value / 60 });
  return (
    <>
      <Typography variant="body2" color="text.secondary">
        {parameter.fieldIndex >= 0
          ? `${t(`area.${parameter.fieldIndex}`)} · ${berries.map((type) => t(`types.${type}`)).join(" / ")}`
          : `${t("favorite berry")}: ${t(parameter.fieldIndex === -1 ? "none" : "all")}`}
        {` · ${t("area bonus")} ${parameter.fieldBonus}% · ${t("good camp ticket")}: ${t(parameter.isGoodCampTicketSet ? "on" : "off")} · ${t("period")}: ${t(periodKeys[parameter.period] ?? "period")} · ${t("event")}: ${t(`events.${parameter.event === "custom" ? "advanced" : parameter.event}`)}`}
        {` · ${t(key("total components"))}: ${
          ["Berries", "Ingredients", "Skills"]
            .filter((_value, index) => parameter.totalFlags[index])
            .map((value) => t(`ranking.ingredientRanking.specialty ${value}`))
            .join(" / ") || t("none")
        }`}
      </Typography>
      <details>
        <summary>{t("details")}</summary>
        <Typography variant="caption" component="div">
          {`${t("tap frequency")} (${t("awake")} / ${t("asleep")}): ${tap(parameter.tapFrequencyAwake)} / ${tap(parameter.tapFrequencyAsleep)}`}
          {` · ${t("energy")}: ${t("always 81%+")} ${t(parameter.isEnergyAlwaysFull ? "on" : "off")} · ${t("sleep score")}: ${parameter.sleepScore} · ${t("e4e per pokemon")}: ${parameter.e4eEnergy} × ${parameter.e4eCount}`}
          {` · ${t("helping bonus")}: ${parameter.helpBonusCount} · ${t("helping bonus addition label")}: ${t(parameter.addHelpingBonusEffect ? "on" : "off")} · ${t("include pity proc")}: ${t(parameter.pityProc ? "on" : "off")}`}
          {` · ${t("average recipe level")}: ${parameter.recipeLevel} · ${t("recipe bonus")}: ${parameter.recipeBonus}%`}
        </Typography>
      </details>
    </>
  );
}

export default function RankingScenarioView({
  storage,
  state,
  environmentKey,
  unsupportedEvent,
  dataIssueCount,
  onEditEnvironment,
  comparisonIv,
  onAddComparison,
  onEditComparison,
  onRemoveComparison,
}: {
  storage: RankingScenarioStorage;
  state: IvState;
  environmentKey: string;
  unsupportedEvent: string | null;
  dataIssueCount: number;
  onEditEnvironment: () => void;
  comparisonIv: PokemonIv | null;
  onAddComparison: () => void;
  onEditComparison: () => void;
  onRemoveComparison: () => void;
}) {
  const { t } = useTranslation();
  const ranking = useRankingScenario(
    storage,
    state.parameter,
    comparisonIv,
    environmentKey,
  );
  const data = useUpstreamDataRefresh();
  const config = ranking.currentConfig;
  const metricNoteKey = isSpMetric(config.target)
    ? "metric note sp"
    : metricNoteKeys[config.target];
  const update = (patch: Partial<RankingScenarioConfig>) =>
    ranking.setConfig({ ...config, ...patch });
  const validation = validateRankingScenario(config, state.parameter);
  const metricLabel = (value: RankingScenarioConfig) =>
    `${t(`ranking.ingredientRanking.${metricKeys[value.target]}`)}${value.target === "specificIngredientCount" && value.ingredient ? ` (${t(`ingredients.${value.ingredient}`)})` : ""}`;
  return (
    <Stack gap={2} sx={{ p: 1 }}>
      <Typography color="text.secondary">
        {t("ranking.brand.subtitle")}
      </Typography>
      {["checking", "updated", "pending", "failed"].includes(data.phase) && (
        <Alert severity={data.phase === "failed" ? "warning" : "info"}>
          {t(`extension.dataRefresh.${data.phase}`)}
        </Alert>
      )}
      {dataIssueCount > 0 && (
        <Alert severity="warning">
          {t("extension.partialData", { count: dataIssueCount })}
        </Alert>
      )}
      {unsupportedEvent !== null && (
        <Alert severity="warning">
          {t("extension.unsupportedEvent", { event: unsupportedEvent })}
        </Alert>
      )}
      <TextField
        select
        label={t(key("purpose"))}
        value={config.purpose}
        onChange={(event) =>
          ranking.setPurpose(event.target.value as RankingScenarioPurpose)
        }
        fullWidth
        size="small"
      >
        {rankingScenarioPurposes.map((purpose) => (
          <MenuItem key={purpose} value={purpose} sx={{ whiteSpace: "normal" }}>
            {t(key(`purpose ${purpose}`))}
          </MenuItem>
        ))}
      </TextField>
      {["traits", "ingredients"].includes(config.purpose) && (
        <DynamicRankingPokemonSelect
          value={config.pokemonName}
          onChange={(pokemonName) =>
            update({
              pokemonName,
              mythIng1: undefined,
              mythIng2: undefined,
              mythIng3: undefined,
            })
          }
        />
      )}
      {config.purpose === "berry" && (
        <TextField
          select
          label={t(key("berry"))}
          value={config.berry ?? ""}
          size="small"
          onChange={(event) =>
            update({ berry: event.target.value as PokemonType })
          }
        >
          <MenuItem value="" disabled>
            {t(key("select condition"))}
          </MenuItem>
          {PokemonTypes.map((type) => (
            <MenuItem key={type} value={type}>
              {t(`types.${type}`)}
            </MenuItem>
          ))}
        </TextField>
      )}
      {config.purpose === "skill" && (
        <TextField
          select
          label={t("main skill")}
          value={config.skill ?? ""}
          size="small"
          onChange={(event) =>
            update({ skill: event.target.value as MainSkillName })
          }
        >
          <MenuItem value="" disabled>
            {t(key("select condition"))}
          </MenuItem>
          {MainSkillNames.map((skill) => (
            <MenuItem key={skill} value={skill}>
              {t(`skills.${skill}.name`)}
            </MenuItem>
          ))}
        </TextField>
      )}
      {config.purpose === "field" && (
        <Stack direction="row" alignItems="center" gap={1}>
          <Typography variant="body2" color="text.secondary">
            {t(key("map"))}:{" "}
            {state.parameter.fieldIndex >= 0
              ? t(`area.${state.parameter.fieldIndex}`)
              : t("none")}
          </Typography>
          <Button size="small" onClick={onEditEnvironment}>
            {`${t(key("map"))} ${t("edit")}`}
          </Button>
        </Stack>
      )}
      <TextField
        select
        label={t("ranking.ingredientRanking.ranking target")}
        value={config.target}
        size="small"
        onChange={(event) =>
          update({ target: event.target.value as RankingScenarioMetric })
        }
      >
        {rankingScenarioMetrics[config.purpose].map((metric) => (
          <MenuItem key={metric} value={metric}>
            {t(`ranking.ingredientRanking.${metricKeys[metric]}`)}
          </MenuItem>
        ))}
      </TextField>
      {(config.purpose === "ingredient" ||
        config.target === "specificIngredientCount") && (
        <TextField
          select
          label={t("ranking.ingredientRanking.target ingredient")}
          value={config.ingredient ?? ""}
          size="small"
          onChange={(event) =>
            update({ ingredient: event.target.value as IngredientName })
          }
        >
          <MenuItem value="" disabled>
            {t(key("select condition"))}
          </MenuItem>
          {IngredientNames.filter((name) => !name.startsWith("unknown")).map(
            (name) => (
              <MenuItem key={name} value={name}>
                <Stack direction="row" gap={1} alignItems="center">
                  <IngredientIcon name={name} />
                  <span>{t(`ingredients.${name}`)}</span>
                </Stack>
              </MenuItem>
            ),
          )}
        </TextField>
      )}
      {metricNoteKey && (
        <Typography variant="caption" color="text.secondary">
          {t(key(metricNoteKey))}
        </Typography>
      )}
      <RankingScenarioOptions config={config} onChange={ranking.setConfig} />
      <Button
        size="small"
        onClick={ranking.resetCurrent}
        sx={{ alignSelf: "flex-end" }}
      >
        {t(key("reset purpose"))}
      </Button>
      <Box
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 1,
          p: 1,
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography>{t(key("environment"))}</Typography>
          <Button onClick={onEditEnvironment}>{t("edit")}</Button>
        </Stack>
        <RankingEnvironmentSummary parameter={state.parameter} />
      </Box>
      {validation && (
        <Alert severity="info">{t(key(`reason ${validation}`))}</Alert>
      )}
      <Stack direction="row" gap={1} alignItems="center">
        <Button
          variant="contained"
          disabled={validation !== null || ranking.status === "running"}
          onClick={() => void ranking.calculate()}
        >
          {t(key(ranking.status === "error" ? "retry" : "calculate"))}
        </Button>
        {ranking.status === "running" && (
          <>
            <CircularProgress size={20} />
            <Typography variant="body2">
              {t(key("calculating"), { count: ranking.progress })}
            </Typography>
            <Button onClick={ranking.cancel}>{t("cancel")}</Button>
          </>
        )}
      </Stack>
      {ranking.status === "cancelled" && (
        <Alert severity="info">{t(key("cancelled"))}</Alert>
      )}
      {ranking.error && (
        <Alert severity="error">
          {t(key("failed"))}:{" "}
          {t(key(`reason ${ranking.error}`), { defaultValue: ranking.error })}
        </Alert>
      )}
      {ranking.result && ranking.snapshot && (
        <>
          {ranking.status === "running" && (
            <Alert severity="info">{t(key("partial result"))}</Alert>
          )}
          {ranking.stale && (
            <Alert severity="warning">
              {t(
                ranking.dataStale
                  ? "extension.dataRefresh.stale"
                  : key("stale"),
              )}
            </Alert>
          )}
          <Box>
            <Typography variant="subtitle2">
              {t(key("result conditions"))}:{" "}
              {t(key(`purpose ${ranking.snapshot.config.purpose}`))}
            </Typography>
            <Typography variant="body2">
              {getRankingResultSubjects(ranking.snapshot.config)
                .map(({ kind, value }) =>
                  t(
                    kind === "skill"
                      ? `skills.${value}.name`
                      : `${subjectTranslationKeys[kind]}.${value}`,
                  ),
                )
                .join(" · ")}
            </Typography>
            <RankingOptionSummary config={ranking.snapshot.config} />
            <RankingEnvironmentSummary
              parameter={ranking.snapshot.environment}
            />
          </Box>
          <RankingScenarioResults
            result={ranking.result}
            comparison={ranking.comparison}
            comparisonIv={comparisonIv}
            stale={ranking.stale}
            dataStale={ranking.dataStale}
            metricLabel={metricLabel(ranking.snapshot.config)}
            metric={ranking.snapshot.config.target}
            environment={ranking.snapshot.environment}
            isPartial={ranking.status === "running"}
            onAddComparison={onAddComparison}
            onEditComparison={onEditComparison}
            onRemoveComparison={onRemoveComparison}
          />
        </>
      )}
    </Stack>
  );
}
