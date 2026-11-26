import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Vendored ReactBits components (upstream code).
    "components/Aurora.tsx", "components/ShinyText.tsx",
    "components/ScrollVelocity.tsx", "components/CountUp.tsx", "components/Magnet.tsx", "components/CircularGallery.tsx",
    "components/RotatingText.tsx", "components/CircularText.tsx", "components/StarBorder.tsx", "components/GradientText.tsx", "components/Silk.tsx",
    "components/LightRays.tsx", "components/BounceCards.tsx", "components/Counter.tsx", "components/ClickSpark.tsx", "components/ScrollStack.tsx",
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
