export interface HeaderEntry {
  readonly key: string;
  readonly value: string;
}

export interface RouteHeaderRule {
  readonly source: string;
  readonly headers: readonly HeaderEntry[];
}

export interface HeaderPolicyOptions {
  readonly includeHsts?: boolean;
}

export const CSP_DIRECTIVES: readonly string[] = [
  "default-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "script-src 'none'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'none'",
  "manifest-src 'self'",
  "media-src 'none'",
  "worker-src 'none'",
  'upgrade-insecure-requests',
];

export const CONTENT_SECURITY_POLICY = CSP_DIRECTIVES.join('; ');

export const HSTS_HEADER: HeaderEntry = {
  key: 'Strict-Transport-Security',
  value: 'max-age=31536000; includeSubDomains',
};

export const BASE_SECURITY_HEADERS: readonly HeaderEntry[] = [
  { key: 'Content-Security-Policy', value: CONTENT_SECURITY_POLICY },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
];

export const CROSS_ORIGIN_PUBLIC_ROUTES: readonly string[] = [
  '/og/*',
  '/favicon.svg',
  '/robots.txt',
  '/sitemap.xml',
];

export function buildHeaderRules(
  options: HeaderPolicyOptions = {},
): readonly RouteHeaderRule[] {
  const globalHeaders: HeaderEntry[] = [...BASE_SECURITY_HEADERS];
  if (options.includeHsts) {
    globalHeaders.push(HSTS_HEADER);
  }
  globalHeaders.push({
    key: 'Cache-Control',
    value: 'public, max-age=0, must-revalidate',
  });

  return [
    {
      source: '/*',
      headers: globalHeaders,
    },
    {
      source: '/_astro/*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
    {
      source: '/fonts/*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
    {
      source: '/og/*',
      headers: [
        { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
    {
      source: '/favicon.svg',
      headers: [
        { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
        { key: 'Cache-Control', value: 'public, max-age=86400' },
      ],
    },
    {
      source: '/robots.txt',
      headers: [
        { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
        { key: 'Cache-Control', value: 'public, max-age=3600' },
      ],
    },
    {
      source: '/sitemap.xml',
      headers: [
        { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
        { key: 'Cache-Control', value: 'public, max-age=3600' },
      ],
    },
    {
      source: '/cv/*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=3600, must-revalidate',
        },
      ],
    },
  ];
}

export function formatCloudflareNetlifyHeaders(
  rules: readonly RouteHeaderRule[],
): string {
  const globalKeys = new Set(
    rules
      .find((rule) => rule.source === '/*')
      ?.headers.map((header) => header.key.toLowerCase()) ?? [],
  );

  const blocks = rules.map((rule) => {
    const lines: string[] = [];
    for (const h of rule.headers) {
      if (rule.source !== '/*' && globalKeys.has(h.key.toLowerCase())) {
        lines.push(`  ! ${h.key}`);
      }
      lines.push(`  ${h.key}: ${h.value}`);
    }
    return `${rule.source}\n${lines.join('\n')}`;
  });
  return `${blocks.join('\n\n')}\n`;
}

function toVercelSourcePattern(source: string): string {
  if (source === '/*') {
    return '/(.*)';
  }
  if (source.endsWith('/*')) {
    return `${source.slice(0, -1)}(.*)`;
  }
  return source;
}

export function formatVercelHeadersConfig(
  rules: readonly RouteHeaderRule[],
): { readonly headers: readonly RouteHeaderRule[] } {
  return {
    headers: rules.map((rule) => ({
      source: toVercelSourcePattern(rule.source),
      headers: rule.headers,
    })),
  };
}
