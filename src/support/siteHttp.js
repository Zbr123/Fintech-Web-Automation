import { env } from '../config/env.js';
import { fetchWithRetry } from '../utils/http.js';

const BROWSER_HEADERS = Object.freeze({
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/161.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
});

export function siteUrl(path = '/') {
  return new URL(path, `${env.baseUrl}/`).toString();
}

export async function getSiteResource(path, { method = 'GET' } = {}) {
  const response = await fetchWithRetry(siteUrl(path), {
    method,
    redirect: 'follow',
    headers: BROWSER_HEADERS,
  });
  const body = method === 'HEAD' ? '' : await response.text();
  return { status: response.status, headers: response.headers, body, url: response.url };
}

export function extractTitle(html) {
  const match = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return match ? match[1].replace(/\s+/g, ' ').trim() : null;
}

export function decodeHtmlEntities(text) {
  return String(text ?? '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;|&#160;/g, ' ');
}

export function extractH1Texts(html) {
  const pattern = /<h1[^>]*>([\s\S]*?)<\/h1>/gi;
  return [...html.matchAll(pattern)]
    .map(match => decodeHtmlEntities(match[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

export function extractLinkTags(html) {
  return [...html.matchAll(/<link\b[^>]*>/gi)].map(match => {
    const tag = match[0];
    const attribute = name => {
      const found = new RegExp(`\\b${name}="([^"]*)"`).exec(tag);
      return found ? decodeHtmlEntities(found[1]) : null;
    };
    return { rel: attribute('rel'), hreflang: attribute('hreflang'), href: attribute('href') };
  });
}

export function extractMetaTags(html) {
  return [...html.matchAll(/<meta\b[^>]*>/gi)].map(match => {
    const tag = match[0];
    const attribute = name => {
      const found = new RegExp(`\\b${name}="([^"]*)"`).exec(tag);
      return found ? decodeHtmlEntities(found[1]) : null;
    };
    return { name: attribute('name'), property: attribute('property'), content: attribute('content') };
  });
}

export function extractJsonLdNodes(html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => match[1]);
  const nodes = [];
  for (const raw of blocks) {
    const data = JSON.parse(raw);
    if (Array.isArray(data)) nodes.push(...data);
    else if (Array.isArray(data['@graph'])) nodes.push(...data['@graph']);
    else nodes.push(data);
  }
  return nodes;
}
