/**
 * Public machine surfaces: the envelope, the response headers and the learning
 * graph facet that every machine-readable record shares.
 *
 * Each area builds its own records from its canonical registry
 * (features/courses/discovery, features/workshops/catalog), so no machine
 * consumer keeps a catalog of its own.
 */

export {
  MACHINE_SURFACE_HEADERS,
  machineSchemaId,
  machineSurfaceEnvelope,
  absoluteLocalizedUrl,
} from "./envelope";
export type { MachineSurfaceEnvelope } from "./envelope";

export { machineGraphFacet } from "./graph";
export type { MachineGraphFacet } from "./graph";
