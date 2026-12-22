import nextVitals from "eslint-config-next/core-web-vitals"
import nextTypescript from "eslint-config-next/typescript"

const config = [
  { ignores: [".next/**", "next-env.d.ts"] },
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      // Thumbnails and avatars are already small and served by YouTube's CDN.
      "@next/next/no-img-element": "off",
    },
  },
]

export default config
