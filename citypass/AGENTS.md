# CityPass — UI/UX engineering instructions

For every CityPass UI/UX design, implementation, review or redesign, prioritize the project-local UI UX Pro Max Skill at `../.agents/skills/ui-ux-pro-max/SKILL.md` (from the CityPass directory). Read its instructions and references before making changes. If the skill is unavailable or validation fails, disclose that limitation rather than claiming to have used it.

- New screens or system-wide redesign: run `python3 ../.agents/skills/ui-ux-pro-max/scripts/search.py "mobile travel exploration map game" --design-system -p "CityPass" --lang zh-Hant -f markdown` from this directory; inspect relevance before applying or persisting a design system.
- Targeted improvements: use explicit domain searches and applicable HTML/web stack guidance. This project uses vanilla HTML, CSS and JavaScript; do not introduce Tailwind or a framework without approval.
- Preserve the map-first experience, Apple-inspired refinement, game exploration, Traditional Chinese, and user-provided real photographs. Never invent market/shop photography or imply demo stores, locations, rewards or check-ins are verified. Keep stories in this site, not the original engineer demo.
- Before delivery verify accessibility (contrast, keyboard/focus, accessible labels), touch targets, safe areas, mobile and desktop responsiveness, navigation, reduced motion, map gestures, quest state, and asset paths. Report what was actually tested, including any browser-test limitations.
- Validate the local skill using `python3 ../.agents/skills/ui-ux-pro-max/scripts/validate_data.py`. The skill is a design-time dependency, not a browser runtime dependency.
