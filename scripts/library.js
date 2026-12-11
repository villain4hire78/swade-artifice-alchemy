import { initializeComponents, validateComponents } from './components.js';
import { initializeMasterwork, validateMasterwork } from './masterwork.js';

/** Initialize both supported catalog sections and return their combined report. */
export async function initializeLibrary() {
  const components = await initializeComponents();
  const masterwork = await initializeMasterwork();
  const report = { ok:components.ok && masterwork.ok, expected:components.expected + masterwork.expected, actual:components.actual + masterwork.actual, components, masterwork };
  return { created:components.created + masterwork.created, retained:components.retained + masterwork.retained, ...report };
}

/** Validate both catalog sections without changing persisted documents. */
export async function validateLibrary(options = {}) {
  const components = await validateComponents(options);
  const masterwork = await validateMasterwork(options);
  return { ok:components.ok && masterwork.ok, expected:components.expected + masterwork.expected, actual:components.actual + masterwork.actual, components, masterwork, problems:[...components.problems, ...masterwork.problems] };
}
