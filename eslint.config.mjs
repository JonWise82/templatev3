import nextConfig from 'eslint-config-next';

const config = [
  {
    ignores: ['.next/**', 'node_modules/**', 'out/**', '.git/**'],
  },
  ...nextConfig,
];

export default config;
