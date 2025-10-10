const swaggerJsdoc = require("swagger-jsdoc");
require("dotenv").config({ quiet: true });


const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Node-setup  API Documentation",
            version: "1.0.0",
            description: "API documentation for Node-Setup",
        },
        apis: [
            "./src/routes/*.js",
            "./src/routes/v1/front/*.js",
            "./src/routes/v1/guest/*.js",
            "./src/routes/v1/admin/*.js",
        ],
        components: {
            securitySchemes: {
                adminAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "Admin JWT token in the format: Bearer <token>",
                },
                managerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description:
                        "Operation Manager JWT token in the format: Bearer <token>",
                },
                userAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "User JWT token in the format: Bearer <token>",
                },
            },
        },
    },
    apis: [
        "./src/routes/*.js",           // For index.js at root of routes
        "./src/routes/v1/admin/*.js",     // All admin .js files
        "./src/routes/v1/front/*.js",     // All front .js files
        "./src/routes/v1/guest/*.js",     // All guest .js files
    ],
};

// Generate Swagger specification
const swaggerSpec = swaggerJsdoc(options);

module.exports = {
    swaggerSpec,
};
