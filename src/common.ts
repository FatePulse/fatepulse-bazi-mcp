import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { API_BASE, PRODUCT, SITE_LINKS, attribution, withUtm } from './config.js';

type ToolReturn = {
  content: Array<{ type: 'text'; text: string }>;
};

function textResult(payload: unknown): ToolReturn {
  return { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
}

export function registerFatepulseCommonTools(server: McpServer): void {
  server.tool(
    'get_fatepulse_policy',
    '返回 FatePulse MCP 的能力說明、換日口徑、真太陽時策略與本地/雲端工具說明。',
    {},
    async () =>
      textResult({
        profile: 'fatepulse-policy/1',
        product: PRODUCT,
        scope: {
          localOffline: ['calculate_bazi_basic', 'calculate_true_solar_time', 'get_fatepulse_policy', 'get_fatepulse_resources'],
          cloudOnline: ['calculate_bazi_pro', 'read_bazi_relationship'],
        },
        dayBoundary: {
          options: {
            ZI_HOUR_23: '23:00-23:59 按次日子時起算日柱（默認，子初換日）',
            MIDNIGHT_00: '00:00 換日，23:00-23:59 仍屬當天',
          },
          default: 'ZI_HOUR_23',
        },
        trueSolarTime: {
          formula: '真太陽時 = UTC + 4×經度分鐘 + 均時差（Meeus ch.28）',
          timezone: '支持 IANA timezoneId（含夏令時重疊/缺失）或數值 timezone + dstOffset',
          note: '未提供 longitude 時不啓用真太陽時',
        },
        cloud: {
          base: API_BASE,
          note: '雲端工具需要聯網與配額；離線時會返回明確的錯誤提示。',
        },
        links: {
          home: withUtm(SITE_LINKS.home, 'policy'),
          baziChart: withUtm(SITE_LINKS.baziChart, 'policy'),
          baziCompatibility: withUtm(SITE_LINKS.baziCompatibility, 'policy'),
        },
        attribution: attribution('policy'),
      }),
  );

  server.tool(
    'get_fatepulse_resources',
    '返回 FatePulse 官方排盤、紫微、占星與合盤頁面鏈接。',
    {},
    async () =>
      textResult({
        links: {
          home: withUtm(SITE_LINKS.home, 'resources'),
          baziChart: withUtm(SITE_LINKS.baziChart, 'resources'),
          ziweiChart: withUtm(SITE_LINKS.ziweiChart, 'resources'),
          astrologyChart: withUtm(SITE_LINKS.astrologyChart, 'resources'),
          baziCompatibility: withUtm(SITE_LINKS.baziCompatibility, 'resources'),
        },
        attribution: attribution('resources'),
      }),
  );
}
