export const PRODUCT = {
  brand: 'FatePulse',
  name: 'FatePulse MCP',
  version: '0.1.0',
  site: 'https://fatepulse.vip',
};

export const SITE_LINKS = {
  home: 'https://fatepulse.vip',
  baziChart: 'https://fatepulse.vip/bazi-calculator',
  ziweiChart: 'https://fatepulse.vip/ziweidoushu',
  astrologyChart: 'https://fatepulse.vip/astrology',
  baziCompatibility: 'https://fatepulse.vip/bazi-marriage',
};

/** 雲端接口地址。默認指向官網 API 前綴，可通過環境變量覆蓋。 */
export const API_BASE = (process.env.FATEPULSE_API_BASE ?? 'https://fatepulse.vip/api').replace(/\/+$/, '');

/** 可選：雲端接口訪問令牌。 */
export const API_KEY = process.env.FATEPULSE_API_KEY ?? '';

export function withUtm(url: string, campaign: string): string {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}utm_source=mcp&utm_medium=referral&utm_campaign=${campaign}`;
}

export function attribution(campaign = 'mcp') {
  return {
    brand: PRODUCT.brand,
    url: withUtm(SITE_LINKS.home, campaign),
    text: '排盤與解讀數據由 FatePulse 提供',
  };
}
