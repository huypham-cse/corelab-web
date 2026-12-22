# Figma mapping

The [OPC Figma file](https://www.figma.com/design/mdr5IdBAP7zkgmrQjwchV5/OPC?node-id=0-1), page 1, was exported on 19 December 2026 to `design/figma/`. `npm run design:extract` produces `design/manifest.json` and the original images from those SVGs.

This is a historical reference. The current rules are in [UI and UX](../docs/UI-UX.md).

| Figma frame | Size | Page or component | Today |
| --- | --- | --- | --- |
| TRANG CHỦ | 1440 × 2885 | `index.html` | Replaced by the story homepage |
| QUỸ CORELAB | 1440 × 2025 | `fund.html` | Replaced; shows only the verified total |
| THAM GIA QUỸ 1–4 | 1440 × 1024–1300 | `donate.html` and the three step URLs | Replaced by one checkout |
| LIÊN HỆ | 1440 × 1900 | `contact.html` | Follows the frame |
| CORELAB 1 | 1440 × 1024 | `virtual-lab.html` | Newton lesson added above it |
| CORELAB 2 | 1440 × 1500 | `simulation.html` | Follows the frame, including four unused sliders |
| TÀI KHOẢN 1–3 | 1440 × 1024 | `account.html`, `transactions.html`, `history.html` | Follows the frames |
| THANH ĐIỀU HƯỚNG | 1448 × 72 | `nav()` in `src/templates/components.js` | Follows the frame, with a mobile menu |
| CHÂN TRANG | 1440 × 320 | `footer()` in `src/templates/components.js` | Follows the frame |

The Figma file has desktop frames only. The mobile layouts, Auth pages, UI library, Newton lesson and experiment standard were designed in code. The frames' donor rows and amounts were placeholders; do not copy them to the site.
