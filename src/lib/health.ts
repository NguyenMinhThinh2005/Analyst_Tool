export type HealthSnapshot = {
  status: "ok";
  service: "channel-profit-analyst";
  phase: 1;
};

export function getHealthSnapshot(): HealthSnapshot {
  return {
    status: "ok",
    service: "channel-profit-analyst",
    phase: 1,
  };
}
