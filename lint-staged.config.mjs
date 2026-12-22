/**
 * @type {import('lint-staged').Configuration}
 */
export default {
  '*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}': [
    'oxfmt --write --no-error-on-unmatched-pattern',
    'oxlint --fix --no-error-on-unmatched-pattern',
  ],
  '*.{json,css,md,yml,yaml}': 'oxfmt --write --no-error-on-unmatched-pattern',
};
