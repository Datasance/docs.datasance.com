import {
  API_VERSION,
  CLI_NAME,
  EDGELET_VERSION,
  OPERATOR_CHART_VERSION,
  PLATFORM_TRAIN,
  REGISTRY,
} from '../config/distribution';

/**
 * Replace {{API_VERSION}}, {{REGISTRY}}, {{CLI_NAME}} and the version
 * placeholders ({{PLATFORM_TRAIN}}, {{EDGELET_VERSION}}, {{OPERATOR_CHART_VERSION}})
 * in code. Versions come from src/config/versions.json.
 */
export function substituteFlavorPlaceholders(text: string): string {
  return text
    .replace(/\{\{API_VERSION\}\}/g, API_VERSION)
    .replace(/\{\{REGISTRY\}\}/g, REGISTRY)
    .replace(/\{\{CLI_NAME\}\}/g, CLI_NAME)
    .replace(/\{\{PLATFORM_TRAIN\}\}/g, PLATFORM_TRAIN)
    .replace(/\{\{EDGELET_VERSION\}\}/g, EDGELET_VERSION)
    .replace(/\{\{OPERATOR_CHART_VERSION\}\}/g, OPERATOR_CHART_VERSION);
}
