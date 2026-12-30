# Local ZMath checks

The inspector remembers the starting payload while you use the bit buttons. Try payload 16 and toggle bits 0, 1, 2 and 3. The edited word is 15877. It lies four bits from the starting word and two bits from payload 26. The inspector highlights all four changes and withholds the suggestion. Undo two changes to see the original candidate again.

Typing or pasting starts an independent inspection. Without an original, a candidate assumes at most two bit errors. A valid word alone cannot tell you where a value came from. The signed dot product uses exact words only.

## Compare signed weights

Expand **Compare signed weights**. The same raw weight read as a ZMath two’s complement value can change the answer. **Try cancellation** uses inputs 1 and 1 with weights 1 and −1. The correct products are 1 and −1. The misread products are −15 and 15. Both sums are zero. Change Input 1 to 2 and compare the new totals. Zero inputs are reported separately because their products stay zero.

## Offline search

Desktop's command palette and Mobile's app and help searches use the same rules in [search.zm](search.zm). For example, search for **pilot browser** on Desktop or **Fit3 voice** in Mobile's Apps tab. Order and spacing are flexible. Desktop lists the V14 inspector in the local OpenZero workspace only.

The renderer normalises text in memory and reports matches against each title, keyword list and description. ZMath decides whether all words matched, tracks the weakest match and ranks each entry. A whole title beats a prefix. Equal scores retain catalogue order.

The compiler enumerates all 160 transitions and ranks into a small TypeScript table. Lookup works on older WebViews without BigInt. The interactive inspector uses the separate generated integer module. Both paths are local and require no model, network or compiler at runtime.

## Reproduce

From the repository root with Node 24 and ZMath Code 0.1.16 on PATH, run

    node scripts/check-v14.mjs --host zmath

This checks the generated search table and integer module, every possible 14-bit input and all 524,288 combinations of received bits and known starting payload. It also verifies a signed dot product. For a search-only change, regenerate and verify with

    node scripts/search-table.mjs --write zmath
    node scripts/search-table.mjs --check zmath

To regenerate the inspector, use an unused output name, review the result and replace the bundled file in src. Run the full check again.

    zmath emit-host zmath/inspect.zm -o inspect.mjs

## Android Back and Escape

[The navigation program](navigation.zm) selects the first visible layer to dismiss. Android Back can return to Home before requesting an exit. Exit requires a ready app, no remaining layer, explicit confirmation from Android that there is no history, no recent Back press within 400 ms and no pending or failed note save. Pressing Escape can dismiss a layer. It never requests an exit or approves a reset.

The app uses one live Capacitor subscription. If registration completes after the screen has gone away, the old callback stays inactive and the registration is removed. A pending save asks you to wait. A failed one brings you back to the note so you can keep a copy.

The compiler evaluates two full sets of 128 states for the bundled [lookup tables](../src/lib/navigation-table.ts). The native callback can use this result immediately, including in WebViews without BigInt. React updates the screen and Capacitor owns native actions. The tests check 16,384 combined states and delayed listener cleanup. They simulate the Android bridge and do not require a connected phone.

From the repository root with Node 24, project dependencies and ZMath Code 0.1.16, run

    node scripts/navigation-table.mjs --check zmath
    node node_modules/vitest/vitest.mjs run src/lib/navigation.test.ts

After a policy edit, use `node scripts/navigation-table.mjs --write zmath` and repeat the checks. The full `node scripts/check-v14.mjs --host zmath` also checks these tables.

### Service checks

The same program maps 16 combinations of pending, unknown, reachable and unreachable results to a summary. A partial batch cannot report that all services are reachable. Repeated button presses share a single active batch. Only an explicit check contacts the existing list of services. Tests use local promises without making network requests.

## Batch inspection

Open **Check a list of V14 words** in the inspector. Paste up to 128 words, review invalid or unresolved entries and select any valid row to inspect the original bits. The list is processed locally and suggestions are never applied automatically. The inspection_status function in inspect.zm classifies each word.
