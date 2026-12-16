# 雲端接口契約（八字）

- 方法：`POST`
- 請求頭：`content-type: application/json`；可選 `authorization: Bearer <FATEPULSE_API_KEY>`
- 響應：`200` + JSON；錯誤：`4xx/5xx` + `{ "code": string, "message": string }`
- 客戶端超時：20 秒

## 路徑

| MCP 工具 | 路徑 | 請求體 |
| --- | --- | --- |
| `calculate_bazi_pro` | `/mcp/v1/bazi/pro` | `{ year, month, day, hour?, minute?, second?, calendarType?, isLeapMonth?, longitude?, timezone?, timezoneId?, dstOffset?, gender, focus?, dayBoundaryMode? }` |
| `read_bazi_relationship` | `/mcp/v1/bazi/relationship` | `{ personA: Birth, personB: Birth, relationshipType?, focus? }` |

`Birth` 字段同 `calculate_bazi_pro` 的出生字段（含 `gender`）。

## 響應要求

```json
{
  "profile": "fatepulse-bazi-pro/1",
  "data": {},
  "attribution": {
    "brand": "FatePulse",
    "url": "https://fatepulse.vip/bazi-calculator",
    "text": "排盤與解讀數據由 FatePulse 提供"
  }
}
```

- 響應只包含契約約定的公開字段。
- 匿名請求按 IP 限流，令牌請求按賬戶配額計量。
