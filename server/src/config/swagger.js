import swaggerUi from "swagger-ui-express";
import jsYaml from "js-yaml";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import appLogger from "../logger.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const setupSwagger = (app) => {
  try {
    const specPath = path.resolve(__dirname, "../../conf/openapi.yaml");
    const document = jsYaml.load(fs.readFileSync(specPath, "utf8"));
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(document, { explorer: true }));
  } catch (err) {
    appLogger.error(`Swagger setup error: ${err.message}`);
  }
};

export default setupSwagger;
