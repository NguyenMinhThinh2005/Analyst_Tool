export type HealthSnapshot = {
  status: "ok";
  service: "channel-profit-analyst";
  phase: 0;
};

export function getHealthSnapshot(): HealthSnapshot {
  return {
    status: "ok",
    service: "channel-profit-analyst",
    phase: 0,
  };
}
