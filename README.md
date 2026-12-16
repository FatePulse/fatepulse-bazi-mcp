# @fatepulse/bazi-mcp

[![npm](https://img.shields.io/npm/v/@fatepulse/bazi-mcp?color=orange)](https://www.npmjs.com/package/@fatepulse/bazi-mcp)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![mcp](https://img.shields.io/badge/MCP-stdio-6b4fbb)](https://modelcontextprotocol.io)

BaZi (Four Pillars) MCP server for Claude, Cursor, Codex and other MCP clients.

- Offline basic charting: Four Pillars, hidden stems, Ten Gods, Na Yin, void branches, twelve stages, branch relations and True Solar Time via `@fatepulse/bazi-engine`
- Cloud pro layer: Shen Sha, strength, favorable elements, climate adjustment, patterns, luck cycles and compatibility via FatePulse API

## Install

```bash
npx -y @fatepulse/bazi-mcp
```

**Claude Desktop / Cursor / Cline** (`mcpServers`):

```json
{
  "mcpServers": {
    "fatepulse-bazi": {
      "command": "npx",
      "args": ["-y", "@fatepulse/bazi-mcp"]
    }
  }
}
```

**Claude Code**:

```bash
claude mcp add --transport stdio fatepulse-bazi -- npx -y @fatepulse/bazi-mcp
```

**Codex**:

```toml
[mcp_servers.fatepulse_bazi]
command = "npx"
args = ["-y", "@fatepulse/bazi-mcp"]
```

For all tools in one server (BaZi + Zi Wei + Western astrology), use [`fatepulse-mcp`](https://github.com/fatepulse/fatepulse-mcp).

## Example

```txt
User: Chart 1998-12-13 12:00, female, 116.39E, UTC+8. Show pillars, Ten Gods and True Solar Time.

Result:
四柱: 戊寅 甲子 甲午 庚午
日主: 甲
真太陽時: 1998-12-13 11:51:35
Day boundary: ZI_HOUR_23 (next day starts at 23:00)
```

Follow-up questions about Shen Sha, strength or patterns invoke the cloud tools.

## Tools

### Offline (local, no network or API key required)

| Tool | Description |
| --- | --- |
| `calculate_bazi_basic` | Four Pillars, hidden stems, Ten Gods, Na Yin, void branches, twelve stages, basic branch relations, True Solar Time |
| `calculate_true_solar_time` | Meeus equation of time + longitude correction + IANA timezone / DST boundaries |
| `get_fatepulse_policy` | Capability boundaries, day boundary and True Solar Time policy |
| `get_fatepulse_resources` | Official page links |

### Cloud (network required)

| Tool | Description |
| --- | --- |
| `calculate_bazi_pro` | Shen Sha, strength, favorable elements, climate adjustment, patterns, luck cycles |
| `read_bazi_relationship` | Two-person BaZi compatibility and relationship analysis |

## Environment

```bash
export FATEPULSE_API_BASE="https://fatepulse.vip/api"
export FATEPULSE_API_KEY="optional-token"
```

Cloud tools send JSON over HTTP; failures return structured errors with the official site URL.

## Agent Skills

```txt
skills/fatepulse-bazi/SKILL.md
skills/fatepulse-hepan/SKILL.md
```

Install into a workspace:

```bash
mkdir -p .claude/skills
cp -r skills/fatepulse-bazi skills/fatepulse-hepan .claude/skills/
```

## Development

```bash
npm install
npm run build
npm test
```

API contract: [`docs/API-CONTRACT.md`](docs/API-CONTRACT.md)

## Related

- Basic engine: [`@fatepulse/bazi-engine`](https://github.com/fatepulse/fatepulse-bazi-engine)
- True Solar Time: [`@fatepulse/true-solar-time`](https://github.com/fatepulse/fatepulse-true-solar-time)
- Online chart: [FatePulse BaZi Calculator](https://fatepulse.vip/bazi-calculator?utm_source=github&utm_medium=referral&utm_campaign=bazi_mcp_readme)
- Compatibility: [FatePulse BaZi Compatibility](https://fatepulse.vip/bazi-marriage?utm_source=github&utm_medium=referral&utm_campaign=bazi_mcp_readme)
- Website: [fatepulse.vip](https://fatepulse.vip?utm_source=github&utm_medium=referral&utm_campaign=bazi_mcp_readme)

## 中文說明

**讓 Claude、Cursor、Codex 直接排八字。**

- 離線基礎排盤：四柱、藏干、十神、納音、空亡、十二長生、真太陽時（由 `@fatepulse/bazi-engine` 提供）
- 雲端專業工具：神煞、旺衰、喜用神、調候、格局、大運與合盤

```bash
npx -y @fatepulse/bazi-mcp
```

Claude Code 安裝：

```bash
claude mcp add --transport stdio fatepulse-bazi -- npx -y @fatepulse/bazi-mcp
```

環境變數：

```bash
export FATEPULSE_API_BASE="https://fatepulse.vip/api"
export FATEPULSE_API_KEY="optional-token"
```

## License

MIT © FatePulse
