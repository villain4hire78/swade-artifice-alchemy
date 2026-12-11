import { initializeComponents, validateComponents, componentReference, checkEnvironment } from './components.js';
import { initializeMasterwork, validateMasterwork, masterworkReference } from './masterwork.js';
import { initializeLibrary, validateLibrary } from './library.js';
const ID = 'swade-artifice-alchemy';
Hooks.once('init', () => {
  const module = game.modules.get(ID);
  module.api = Object.freeze({ initializeComponents, validateComponents, componentReference, initializeMasterwork, validateMasterwork, masterworkReference, initializeLibrary, validateLibrary, checkEnvironment });
});
Hooks.once('ready', () => {
  if (!game.user.isGM) return;
  console.info(`${ID} |`, game.i18n.localize(`${ID}.Ready`));
  const { missing } = checkEnvironment();
  if (missing.length) console.warn(`${ID} |`, game.i18n.format(`${ID}.DependencyWarning`, { modules: missing.join(', ') }));
});
