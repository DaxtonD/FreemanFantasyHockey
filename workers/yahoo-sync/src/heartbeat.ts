import { writeFileSync } from 'node:fs';

const HEARTBEAT_FILE = '/tmp/worker-heartbeat';
const INTERVAL_MS = 15_000;

/** Backs the container HEALTHCHECK in docker/worker.Dockerfile — workers have no HTTP listener
 *  to probe, so liveness is a periodically-touched file instead. */
export function startHeartbeat(): void {
  const tick = () => writeFileSync(HEARTBEAT_FILE, String(Date.now()));
  tick();
  setInterval(tick, INTERVAL_MS).unref();
}
