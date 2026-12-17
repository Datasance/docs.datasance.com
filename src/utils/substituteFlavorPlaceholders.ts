import {API_VERSION, CLI_NAME, REGISTRY, VERSION_PLACEHOLDERS} from '../config/distribution';

/**
 * Replace {{API_VERSION}}, {{REGISTRY}}, {{CLI_NAME}} and every version placeholder
 * ({{PLATFORM_TRAIN}}, {{CONTROLLER_VERSION}}, {{EDGELET_VERSION}}, {{OPERATOR_CHART_VERSION}}
 * and the others in VERSION_PLACEHOLDERS) in code. Versions come from src/config/versions.json.
 */
export function substituteFlavorPlaceholders(text: string): string {
  let out = text
    .replace(/\{\{API_VERSION\}\}/g, API_VERSION)
    .replace(/\{\{REGISTRY\}\}/g, REGISTRY)
    .replace(/\{\{CLI_NAME\}\}/g, CLI_NAME);
  for (const [name, value] of Object.entries(VERSION_PLACEHOLDERS)) {
    out = out.split(`{{${name}}}`).join(value);
  }
  return out;
}
