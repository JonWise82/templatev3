import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
} from '@asteasolutions/zod-to-openapi';
import { EchoRequestSchema, EchoResponseSchema } from '../src/models/echo';
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'yaml';

// Create registry
const registry = new OpenAPIRegistry();

// Register schemas
registry.register('EchoRequest', EchoRequestSchema);
registry.register('EchoResponse', EchoResponseSchema);

// Register the /api/echo endpoint
registry.registerPath({
  method: 'post',
  path: '/api/echo',
  summary: 'Echo API endpoint',
  description: 'Accepts a message and echoes it back',
  tags: ['Echo'],
  request: {
    body: {
      content: {
        'application/json': {
          schema: EchoRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Successful echo response',
      content: {
        'application/json': {
          schema: EchoResponseSchema,
        },
      },
    },
    400: {
      description: 'Validation error',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              error: { type: 'string' },
              issues: { type: 'array' },
            },
          },
        },
      },
    },
  },
});

// Generate OpenAPI document
const generator = new OpenApiGeneratorV31(registry.definitions);
const document = generator.generateDocument({
  openapi: '3.1.0',
  info: {
    title: 'Impact API',
    version: '1.0.0',
    description: 'Next.js + TypeScript + Firebase App Hosting API',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local development server',
    },
  ],
});

// Ensure openapi directory exists
const openapiDir = path.join(process.cwd(), 'openapi');
if (!fs.existsSync(openapiDir)) {
  fs.mkdirSync(openapiDir, { recursive: true });
}

// Write to YAML file
const yamlString = yaml.stringify(document);
const outputPath = path.join(openapiDir, 'openapi.yaml');
fs.writeFileSync(outputPath, yamlString, 'utf-8');

console.log(`✅ OpenAPI spec generated at: ${outputPath}`);
