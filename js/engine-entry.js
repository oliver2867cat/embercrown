// The one place where the interface meets the rules. Screens never import engine modules themselves:
//
//   import { E, ask } from '../engine-entry.js';
//   E.gate(S)                        anything the engine exports
//   ask('courtInfo', [], S)          a selector that may not be built yet, or may stumble on an odd save: the second
//                                    argument is what the screen shows instead
import * as core from './engine/core.js';
import * as state from './engine/state.js';
import * as rules from './engine/index.js';

// A plain object, not the module itself, so that the gallery and tests can put made-up answers in place.
export const E = Object.assign({}, core, state, rules);

const told = Object.create(null);
export function ask(name, instead, ...args) {
  if (typeof E[name] !== 'function') return instead;
  try {
    const v = E[name](...args);
    return v == null ? instead : v;
  } catch (e) {
    if (!told[name]) { told[name] = true; console.warn('selector ' + name + ' failed', e); }
    return instead;
  }
}
