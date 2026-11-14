import swaggerUi from "swagger-ui-express";
import jsYaml from "js-yaml";
import fs from "fs";

const setupSwagger = (app) => {
    try {
        const document = jsYaml.load(fs.readFileSync("./conf/openapi.yaml", "utf8"));
        app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(document, { explorer: true }));
    } catch (err) {
        console.error("Swagger setup error:", err.message);
    }
};

export default setupSwagger;