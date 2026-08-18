export type MetricPlatform = "youtube" | "facebook" | "tiktok";
export type MetricAvailability =
  "available" | "not_available" | "permission_dependent";
export type MetricValueType =
  "integer" | "decimal" | "rate" | "duration" | "currency";

export type MetricDefinition = {
  id: string;
  platform: MetricPlatform;
  key: string;
  displayName: string;
  description: string;
  unit: string;
  valueType: MetricValueType;
  source: string;
  formula: string | null;
  timezoneBehavior: string;
  version: number;
  caveat: string | null;
  availability: MetricAvailability;
};

export type MetricObservation = {
  status: "available" | "not_available" | "permission_denied";
  value: number | null;
};

function registryKey(definition: MetricDefinition): string {
  return `${definition.platform}:${definition.key}:v${definition.version}`;
}

export class MetricRegistry {
  readonly #definitions: readonly MetricDefinition[];
  readonly #byKey: ReadonlyMap<string, MetricDefinition>;

  constructor(definitions: readonly MetricDefinition[]) {
    const byKey = new Map<string, MetricDefinition>();

    for (const definition of definitions) {
      const key = registryKey(definition);
      if (byKey.has(key)) {
        throw new Error(`Duplicate metric definition: ${key}`);
      }
      byKey.set(key, definition);
    }

    this.#definitions = [...definitions];
    this.#byKey = byKey;
  }

  list(platform?: MetricPlatform): readonly MetricDefinition[] {
    if (!platform) return [...this.#definitions];
    return this.#definitions.filter(
      (definition) => definition.platform === platform,
    );
  }

  find(
    platform: MetricPlatform,
    key: string,
    version: number,
  ): MetricDefinition | undefined {
    return this.#byKey.get(`${platform}:${key}:v${version}`);
  }
}

export function resolveMetricObservationValue(
  observation: MetricObservation,
): number | null {
  if (observation.status !== "available") return null;
  return observation.value;
}
