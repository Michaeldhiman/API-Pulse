import { z } from 'zod';
import { env } from '../config/env.js';

/**
 * Checks if an IP or hostname is private/internal/loopback/cloud-metadata
 */
export function isPrivateOrLocalHost(hostname) {
  if (!hostname) return true;
  const host = hostname.toLowerCase().trim();

  // Hostname exact & suffix matching
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost')
  ) {
    return true;
  }

  // IPv4 matching
  const ipV4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  const match = host.match(ipV4Regex);
  if (match) {
    const oct1 = parseInt(match[1], 10);
    const oct2 = parseInt(match[2], 10);
    const oct3 = parseInt(match[3], 10);
    const oct4 = parseInt(match[4], 10);

    if (oct1 > 255 || oct2 > 255 || oct3 > 255 || oct4 > 255) return true;

    // 127.0.0.0/8 (Loopback)
    if (oct1 === 127) return true;
    // 10.0.0.0/8 (Private RFC 1918)
    if (oct1 === 10) return true;
    // 172.16.0.0/12 (Private RFC 1918: 172.16.0.0 to 172.31.255.255)
    if (oct1 === 172 && oct2 >= 16 && oct2 <= 31) return true;
    // 192.168.0.0/16 (Private RFC 1918)
    if (oct1 === 192 && oct2 === 168) return true;
    // 169.254.0.0/16 (Link-local & AWS/GCP/Azure/Render Metadata 169.254.169.254)
    if (oct1 === 169 && oct2 === 254) return true;
    // 0.0.0.0/8 (Broadcast/Current)
    if (oct1 === 0) return true;
    // 100.64.0.0/10 (Shared Carrier-grade NAT)
    if (oct1 === 100 && oct2 >= 64 && oct2 <= 127) return true;
  }

  return false;
}

const urlSchema = z.string()
  .url('A valid URL is required (e.g. https://api.example.com/health)')
  .refine((val) => {
    try {
      const parsed = new URL(val);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return false;
      }
      // Block SSRF to local/private/cloud-metadata in production
      if (env.NODE_ENV === 'production' && isPrivateOrLocalHost(parsed.hostname)) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }, {
    message: 'URL must use HTTP or HTTPS and cannot point to internal/private addresses.',
  });

export const createApiSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  url: urlSchema,
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']).default('GET'),
  check_interval: z.coerce.number().int().min(10, 'Check interval must be at least 10 seconds').max(86400).default(60),
  timeout: z.coerce.number().int().min(500, 'Timeout must be at least 500ms').max(60000).default(5000),
  expected_status: z.coerce.number().int().min(100).max(599).default(200),
  degraded_threshold: z.coerce.number().int().min(50, 'Degraded threshold must be at least 50ms').max(60000).default(1500).optional(),
  headers: z.record(z.string()).optional().nullable(),
  body: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
  failure_threshold: z.coerce.number().int().min(1).max(20).default(3).optional(),
  email_enabled: z.boolean().default(true).optional(),
});

export const updateApiSchema = createApiSchema.partial();

export const updateAlertConfigSchema = z.object({
  email_enabled: z.boolean().optional(),
  failure_threshold: z.coerce.number().int().min(1).max(20).optional(),
});
