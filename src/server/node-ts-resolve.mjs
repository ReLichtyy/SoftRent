/*
 * Node hook for running src/server and api/ directly with Node's type
 * stripping (tests, scripts/stripe-setup.ts).
 *
 * Server code imports sibling TypeScript files as `./x.js`, the specifier
 * that works once Vercel compiles the functions. Node does not map `.js` to
 * `.ts`, so when a relative `.js` import does not exist this retries it as
 * `.ts`. Load it with `node --import ./src/server/node-ts-resolve.mjs`.
 */
import { registerHooks } from 'node:module'

registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context)
    } catch (error) {
      const relative = specifier.startsWith('./') || specifier.startsWith('../')
      if (error?.code !== 'ERR_MODULE_NOT_FOUND' || !relative || !specifier.endsWith('.js')) throw error
      return nextResolve(`${specifier.slice(0, -3)}.ts`, context)
    }
  },
})
