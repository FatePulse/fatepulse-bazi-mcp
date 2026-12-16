import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { API_BASE, attribution } from './config.js';
import { calculateBasicBazi, type BasicBaziInput } from '@fatepulse/bazi-engine';
import { calculateTrueSolarTime } from '@fatepulse/true-solar-time';
import { callFatepulseRemote, FatepulseRemoteError } from './remote/client.js';

type ToolReturn = {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
};

function textResult(payload: unknown, isError = false): ToolReturn {
  return {
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    ...(isError ? { isError: true } : {}),
  };
}

function localErrorResult(error: unknown, campaign: string): ToolReturn {
  return textResult(
    {
      error: {
        code: 'INVALID_INPUT',
        message: error instanceof Error ? error.message : String(error),
      },
      attribution: attribution(campaign),
    },
    true,
  );
}

async function remoteResult(path: string, payload: unknown, campaign: string): Promise<ToolReturn> {
  try {
    return textResult(await callFatepulseRemote(path, payload));
  } catch (error) {
    const code = error instanceof FatepulseRemoteError ? error.code : 'REMOTE_ERROR';
    return textResult(
      {
        error: {
          code,
          message: error instanceof Error ? error.message : String(error),
          serviceUrl: 'https://fatepulse.vip',
          remoteBase: API_BASE,
        },
        attribution: attribution(campaign),
      },
      true,
    );
  }
}

const birthFields = {
  year: z.number().int().min(1900).max(2100).describe('出生年份（公曆）'),
  month: z.number().int().min(1).max(12).describe('出生月份（農曆輸入時爲農曆月）'),
  day: z.number().int().min(1).max(31).describe('出生日'),
  hour: z.number().int().min(0).max(23).optional().describe('出生小時 0-23；未知時辰可省略'),
  minute: z.number().int().min(0).max(59).optional().describe('出生分鐘'),
  second: z.number().int().min(0).max(59).optional().describe('出生秒'),
  calendarType: z.enum(['solar', 'lunar']).optional().describe('曆法類型，默認 solar'),
  isLeapMonth: z.boolean().optional().describe('農曆輸入時是否爲閏月'),
  longitude: z.number().min(-180).max(180).optional().describe('出生地經度（東經爲正）；提供後啓用真太陽時'),
  timezone: z.number().min(-14).max(14).optional().describe('UTC 時區小時數，如北京爲 8'),
  timezoneId: z.string().optional().describe('IANA 時區，如 Asia/Shanghai；優先於 timezone'),
  dstOffset: z.number().min(-2).max(2).optional().describe('夏令時偏移小時數（僅 timezone 數值模式使用）'),
};

const genderField = z.enum(['male', 'female']).describe('性別');

export function registerBaziTools(server: McpServer): void {
  server.tool(
    'calculate_bazi_basic',
    '離線基礎八字排盤：四柱、藏干、十神、納音、空亡、十二長生、基礎地支關係與真太陽時。',
    {
      ...birthFields,
      enableTrueSolarTime: z.boolean().optional().describe('默認 true；提供 longitude 時生效'),
      dayBoundaryMode: z
        .enum(['MIDNIGHT_00', 'ZI_HOUR_23'])
        .optional()
        .describe('換日口徑：ZI_HOUR_23（默認，23:00 起算次日）或 MIDNIGHT_00（00:00 換日）'),
    },
    async (args) => {
      try {
        return textResult(calculateBasicBazi(args as BasicBaziInput));
      } catch (error) {
        return localErrorResult(error, 'bazi_basic');
      }
    },
  );

  server.tool(
    'calculate_true_solar_time',
    '離線計算真太陽時：根據出生當地時間、經度、IANA 時區或 UTC 偏移，輸出經度校正、均時差與真太陽時。',
    {
      year: z.number().int().min(1900).max(2100),
      month: z.number().int().min(1).max(12),
      day: z.number().int().min(1).max(31),
      hour: z.number().int().min(0).max(23),
      minute: z.number().int().min(0).max(59).optional(),
      second: z.number().int().min(0).max(59).optional(),
      longitude: z.number().min(-180).max(180).describe('出生地經度（東經爲正）'),
      timezone: z.number().min(-14).max(14).optional().describe('UTC 時區小時數'),
      timezoneId: z.string().optional().describe('IANA 時區，如 Asia/Shanghai；優先於 timezone'),
      dstOffset: z.number().min(-2).max(2).optional().describe('夏令時偏移小時數（僅數值時區模式）'),
    },
    async (args) => {
      try {
        const result = calculateTrueSolarTime(
          {
            year: args.year,
            month: args.month,
            day: args.day,
            hour: args.hour,
            minute: args.minute,
            second: args.second,
            timeZoneId: args.timezoneId,
            timeZoneOffset: args.timezone,
            dstOffset: args.dstOffset,
          },
          { longitude: args.longitude },
        );
        return textResult({ ...result, attribution: attribution('true_solar_time') });
      } catch (error) {
        return localErrorResult(error, 'true_solar_time');
      }
    },
  );

  server.tool(
    'calculate_bazi_pro',
    '雲端專業八字排盤：在基礎四柱之上返回神煞、旺衰、喜用神、調候、格局、大運/流年等專業分析。需要聯網並可能消耗配額。',
    {
      ...birthFields,
      gender: genderField,
      focus: z.string().optional().describe('可選關注主題，例如 事業 / 感情 / 財運 / 健康'),
      dayBoundaryMode: z.enum(['MIDNIGHT_00', 'ZI_HOUR_23']).optional(),
    },
    async (args) => remoteResult('/mcp/v1/bazi/pro', args, 'bazi_pro'),
  );

  server.tool(
    'read_bazi_relationship',
    '雲端專業八字合盤：比較兩個人的五行互動、關係模式與相處建議。需要聯網並可能消耗配額。',
    {
      personA: z.object({ ...birthFields, gender: genderField }).describe('甲方出生信息'),
      personB: z.object({ ...birthFields, gender: genderField }).describe('乙方出生信息'),
      relationshipType: z
        .enum(['marriage', 'romance', 'friendship', 'family', 'colleague'])
        .optional()
        .describe('關係類型，默認 marriage'),
      focus: z.string().optional(),
    },
    async (args) => remoteResult('/mcp/v1/bazi/relationship', args, 'bazi_relationship'),
  );
}
