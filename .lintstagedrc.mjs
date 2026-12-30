/** Solo sobre los archivos del commit: rápido y sin tocar lo demás. */
const config = {
  "*.{ts,tsx,mjs}": ["eslint --fix --max-warnings=0", "prettier --write"],
  "*.{json,md,css,yml,yaml}": ["prettier --write"],
}

export default config
