export interface SupportingChartScale {
  maxVal: number;
  ticks: number[];
}

/**
 * Computes rounded Y-axis ticks and upper bound for supporting bar charts.
 * Preserves the [0, 10, 20, 30, 40, 50] scale for values <= 50 and scales cleanly above 50.
 */
export function computeSupportingChartScale(values: number[]): SupportingChartScale {
  const finiteMax = Math.max(0, ...values.filter((v) => Number.isFinite(v)));
  if (finiteMax <= 50) {
    return {
      maxVal: 50,
      ticks: [0, 10, 20, 30, 40, 50],
    };
  }

  const rawStep = finiteMax / 5;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const residual = rawStep / magnitude;

  let niceFactor = 10;
  if (residual <= 1) niceFactor = 1;
  else if (residual <= 2) niceFactor = 2;
  else if (residual <= 2.5) niceFactor = 2.5;
  else if (residual <= 5) niceFactor = 5;

  const step = niceFactor * magnitude;
  const maxVal = step * 5;
  const ticks = [0, 1, 2, 3, 4, 5].map((i) => Math.round(i * step * 100) / 100);

  return { maxVal, ticks };
}
