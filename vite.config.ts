import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Split large dependencies and the exercise data so updates only re-download what changed.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "library", test: /src[\/]data[\/]/ },
            { name: "charts", test: /node_modules[\/](recharts|d3-|victory-vendor)/ },
            { name: "vendor", test: /node_modules[\/](react|react-dom|scheduler|framer-motion|motion-)/ }
          ]
        }
      }
    }
  }
});
