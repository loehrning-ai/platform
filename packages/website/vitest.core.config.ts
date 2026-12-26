import { mergeConfig } from "vitest/config";
import base from "./vitest.config";

// The unit tests CI runs: the application itself. Tests of course, book and
// workshop content stay out and run locally with `bun run test`. A new feature
// folder is covered without a change here.
export default mergeConfig(base, {
  test: {
    exclude: ["blog", "books", "courses", "open-source", "workshops"].map(
      (area) => `src/features/${area}/**`,
    ),
  },
});
