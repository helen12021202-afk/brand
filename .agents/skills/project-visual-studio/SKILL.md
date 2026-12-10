---
name: project-visual-studio
description: CityPass visual production entry point for image generation, commercial photography, brand visuals, posters, social assets and image review. Use automatically for visual inputs and image work, not general UI code.
---
# Project Visual Studio 1.0

## Default behavior
Receiving an image or visual brief without instructions triggers safe visual analysis and design planning. Determine source role (original to preserve, edit target, style reference, logo, supporting material) from context; if not established, do not silently modify the original. Inspect the actual image before assessing subject, style, lighting or quality. A filename is not visual evidence. If the source cannot be inspected, state the limitation and provide conditional directions.

Read `references/art-direction.md` and `references/visual-audit.md`. The 30 recipe catalog is at repository-root path `citypass/business/creative-studio.js` (from this Skill directory: `../../../citypass/business/creative-studio.js`). Use its taxonomy as inspiration, not compulsory templates. Choose an appropriate sector and exact deliverable from evidence. Do not reuse a style merely because it was successful for another store. Prefer three materially different directions when a brief is open; produce only the requested number of final images. Respect explicit user style choices and existing brand standards. Keep actual visual design and verified brand preferences distinct.

## Production
1. Establish purpose, audience, source role, channel, size, safe area, text verbatim, invariants and restrictions. Infer safe defaults only where user has not specified them; identify unknowns. Avoid unnecessary questions.
2. Art-direct the scene: composition, camera/framing, light direction/softness, material and palette, typography hierarchy, negative space. Compare candidates by composition and medium, not just colors.
3. Use existing original image pixels for faithful layouts. Do not alter the actual product, portion, container, logo or landmark without authorization. Use a native image-generation/editing capability when a raster transformation is intended; do not replace that output with code-rendered placeholders. When the platform exposes a built-in image generation tool, prefer it for actual generation/edits. If unavailable, report that; no unauthorized API purchase, CLI fallback or external file transfer. Use deterministic layout for exact text and approved logo placement, and verify it does not distort/crop protected subjects.
4. Inspect the actual output. Compare with original, check text, logo, scale, edges, hands, shadows, materials, dimensions and safe area. If defects remain, make at most two targeted correction passes. Never claim a visual check from a prompt or a metadata scan alone.
5. Save new versions without overwriting originals. Return the actual asset, design rationale, and checks done; distinguish planned versus generated, and require authorization before publishing.

## Project and vendor boundaries
UI/UX and website interface tasks still follow the Project UI/UX entry and its documented fallback. This local Skill is original project guidance; official OpenAI ImageGen and Anthropic Canvas Design are optional references, not bundled or automatically installed. See references/art-direction.md for links. Never run unknown scripts or bypass hook trust. No live image API is configured in the static CityPass site. Its browser tool can plan and compose a local original photo, not generate photorealistic pixels. Do not call the preview an AI-generated commercial image.

## Preference management
Store only confirmed, store-specific aesthetic preferences and approved style IDs. Do not infer persistent preferences from a single upload or cross tenant boundaries. A rejection is not automatically a universal style ban.
