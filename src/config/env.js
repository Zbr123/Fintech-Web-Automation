import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const parseBool = (value, fallback) => {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
};

export const env = Object.freeze({
  baseUrl: (process.env.BASE_URL || 'https://www.bluecoinsapp.com').replace(/\/+$/, ''),
  browser: process.env.BROWSER || 'chromium',
  headless: parseBool(process.env.HEADLESS, true),
  windowSize: process.env.WINDOW_SIZE || '1440x900',
  timeout: Number.parseInt(process.env.TIMEOUT ?? '', 10) || 15000,
  outputDir: process.env.OUTPUT_DIR || './output',
});

export default env;
