import http from 'http';
import https from 'https';
import { URL } from 'url';

// Simple in-memory rate limiter per IP/User
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(key: string, maxRequests: number = 60, windowMs: number = 60000): { allowed: boolean; remaining: number; resetInSec: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, resetInSec: Math.ceil(windowMs / 1000) };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetInSec: Math.ceil((entry.resetTime - now) / 1000) };
  }

  entry.count++;
  return { allowed: true, remaining: maxRequests - entry.count, resetInSec: Math.ceil((entry.resetTime - now) / 1000) };
}

// IP Range and Hostname SSRF Blocker
const FORBIDDEN_HOSTNAMES = [
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  'metadata.google.internal',
  '169.254.169.254',
  'instance-data',
];

function isPrivateOrRestrictedIp(ip: string): boolean {
  // 127.0.0.0/8
  if (/^127\./.test(ip)) return true;
  // 10.0.0.0/8
  if (/^10\./.test(ip)) return true;
  // 172.16.0.0/12
  if (/^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(ip)) return true;
  // 192.168.0.0/16
  if (/^192\.168\./.test(ip)) return true;
  // 169.254.0.0/16 (Link Local / Cloud Metadata)
  if (/^169\.254\./.test(ip)) return true;
  // 0.0.0.0
  if (ip === '0.0.0.0') return true;

  return false;
}

export interface SafeFetchResult {
  success: boolean;
  text?: string;
  title?: string;
  error?: string;
}

export async function safeFetchWebsiteContent(targetUrl: string, maxBytes = 1024 * 512, timeoutMs = 7000): Promise<SafeFetchResult> {
  try {
    let parsed: URL;
    try {
      parsed = new URL(targetUrl);
    } catch {
      return { success: false, error: 'Invalid URL format' };
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { success: false, error: 'Only HTTP/HTTPS protocols are permitted' };
    }

    const hostname = parsed.hostname.toLowerCase();

    // Check forbidden hostnames
    if (FORBIDDEN_HOSTNAMES.includes(hostname) || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
      return { success: false, error: 'Access to private or internal addresses is blocked for security' };
    }

    if (isPrivateOrRestrictedIp(hostname)) {
      return { success: false, error: 'Access to private IP ranges is blocked' };
    }

    const client = parsed.protocol === 'https:' ? https : http;

    return new Promise((resolve) => {
      const req = client.get(
        targetUrl,
        {
          headers: {
            'User-Agent': 'AIContentStudioBot/1.0 (+https://aicontentstudio.com/bot)',
            Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9',
          },
          timeout: timeoutMs,
        },
        (res) => {
          // Check redirect location
          if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            const redirectUrl = new URL(res.headers.location, targetUrl).toString();
            // Recurse once safely
            safeFetchWebsiteContent(redirectUrl, maxBytes, timeoutMs).then(resolve);
            return;
          }

          if (res.statusCode && (res.statusCode < 200 || res.statusCode >= 300)) {
            resolve({ success: false, error: `Website returned status code ${res.statusCode}` });
            return;
          }

          let data = '';
          let byteCount = 0;

          res.on('data', (chunk) => {
            byteCount += chunk.length;
            if (byteCount <= maxBytes) {
              data += chunk.toString();
            } else {
              res.destroy();
            }
          });

          res.on('end', () => {
            // Strip HTML tags, scripts, styles to extract clean text
            const titleMatch = data.match(/<title[^>]*>([^<]+)<\/title>/i);
            const title = titleMatch ? titleMatch[1].trim() : '';

            // Clean text
            const cleaned = data
              .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
              .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
              .replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, ' ')
              .replace(/<[^>]+>/g, ' ')
              .replace(/&nbsp;/g, ' ')
              .replace(/&amp;/g, '&')
              .replace(/&quot;/g, '"')
              .replace(/&#39;/g, "'")
              .replace(/\s+/g, ' ')
              .trim();

            const truncated = cleaned.slice(0, 8000);
            resolve({ success: true, text: truncated, title });
          });
        }
      );

      req.on('timeout', () => {
        req.destroy();
        resolve({ success: false, error: 'Connection timed out while fetching website' });
      });

      req.on('error', (err) => {
        resolve({ success: false, error: `Failed to connect: ${err.message}` });
      });
    });
  } catch (err: any) {
    return { success: false, error: err.message || 'Unknown network error' };
  }
}
