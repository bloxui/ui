"use client";

// Every chart variant on /charts, by id. Keep in step with lib/chart-gallery.ts.
import type { ComponentType } from "react";
import AreaPercent from "./area-percent";
import AreaSimple from "./area-simple";
import AreaStacked from "./area-stacked";
import AreaStep from "./area-step";
import BarGrouped from "./bar-grouped";
import BarHorizontal from "./bar-horizontal";
import BarListPages from "./bar-list-pages";
import BarPercent from "./bar-percent";
import BarSign from "./bar-sign";
import BarStacked from "./bar-stacked";
import ComboMargin from "./combo-margin";
import ComboStacked from "./combo-stacked";
import DonutPie from "./donut-pie";
import DonutSemi from "./donut-semi";
import DonutSpending from "./donut-spending";
import GaugeNeedle from "./gauge-needle";
import GaugeRow from "./gauge-row";
import KpiGrid from "./kpi-grid";
import KpiLoading from "./kpi-loading";
import KpiTarget from "./kpi-target";
import LineComparison from "./line-comparison";
import LineForecast from "./line-forecast";
import LineMulti from "./line-multi";
import RadarCompare from "./radar-compare";
import RadarSkills from "./radar-skills";
import RadialGoals from "./radial-goals";
import RadialStorage from "./radial-storage";
import SegmentedStorage from "./segmented-storage";
import SparklineTable from "./sparkline-table";
import UptimeStatus from "./uptime-status";

export const chartVariants: Record<string, ComponentType> = {
  "area-percent": AreaPercent,
  "area-simple": AreaSimple,
  "area-stacked": AreaStacked,
  "area-step": AreaStep,
  "bar-grouped": BarGrouped,
  "bar-horizontal": BarHorizontal,
  "bar-list-pages": BarListPages,
  "bar-percent": BarPercent,
  "bar-sign": BarSign,
  "bar-stacked": BarStacked,
  "combo-margin": ComboMargin,
  "combo-stacked": ComboStacked,
  "donut-pie": DonutPie,
  "donut-semi": DonutSemi,
  "donut-spending": DonutSpending,
  "gauge-needle": GaugeNeedle,
  "gauge-row": GaugeRow,
  "kpi-grid": KpiGrid,
  "kpi-loading": KpiLoading,
  "kpi-target": KpiTarget,
  "line-comparison": LineComparison,
  "line-forecast": LineForecast,
  "line-multi": LineMulti,
  "radar-compare": RadarCompare,
  "radar-skills": RadarSkills,
  "radial-goals": RadialGoals,
  "radial-storage": RadialStorage,
  "segmented-storage": SegmentedStorage,
  "sparkline-table": SparklineTable,
  "uptime-status": UptimeStatus,
};
