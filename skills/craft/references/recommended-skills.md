# Recommended skills

Use the harness's available skills or installed skill files to find a companion
that fits the current task. Read only the relevant skill and resources. Missing
skills do not block Craft; continue with its own workflow, platform guidance,
slop catalogue, and the actual component library's documentation.

The links below identify upstream sources, not runtime dependencies. Installation
of third-party skills or packages requires a separate request or approval.

| Skill | Publisher | Load when | What it adds |
| --- | --- | --- | --- |
| [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md) | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Exploring a new visual direction or a specific UX concern | Searchable styles, palettes, typography, and interface guidance; filter suggestions by the actual platform and project tokens |
| [shadcn](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/SKILL.md) | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | The project uses shadcn/ui or that foundation was explicitly chosen | Component discovery, composition, and usage; prefer this library-owner guidance for its APIs |
| [apple-design](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md) | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Web work calls for direct manipulation, gesture-aware interaction, or fluid motion | Apple's physical interaction principles translated for the web; this is not native Apple API guidance or a reason to change the project's visual style |
| [animation-vocabulary](https://github.com/emilkowalski/skills/blob/main/skills/animation-vocabulary/SKILL.md) | [emilkowalski/skills](https://github.com/emilkowalski/skills) | The user needs a name for a described motion effect | Precise terminology for discussing an effect; it does not design or implement the motion |
| [find-animation-opportunities](https://github.com/emilkowalski/skills/blob/main/skills/find-animation-opportunities/SKILL.md) | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Exploring where motion could improve feedback, continuity, or state changes | Read-only motion proposals with a purpose and restraint; implementation stays within the user's authorized build scope |
| [web-design-guidelines](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md) | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | Reviewing a web interface's usability or accessibility | A web review checklist; read the installed skill's bundled guidelines according to its instructions |
| [unslop-ui](https://github.com/felipebasurto/unslop-ui/blob/main/skills/unslop-ui/SKILL.md) | [felipebasurto/unslop-ui](https://github.com/felipebasurto/unslop-ui) | Reviewing or cleaning up generic UI copy and decorative surface | Additional cleanup diagnostics; use its plan mode for a read-only audit |
| [design-taste-frontend](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md) | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Building or redesigning a company or marketing website; auditing one | A full website workflow with dealt palettes, type, and layouts, a real-browser checker, a copy linter, and a finish gate; not for app screens, dashboards, native, or desktop UI |

## Apply findings within Craft

The project's approved design, target platform, and requested mode remain the
basis for decisions. Style and palette suggestions inform options; reuse the
existing system when it already sets the direction. A web skill does not establish
native control behavior or native runtime verification.

Motion must help the task, preserve keyboard and other non-gesture access, and
respect reduced-motion preferences. Naming an effect or finding an opportunity
does not authorize adding animation libraries or implementing extra features.

For audits, keep companion skills read-only and return findings in Craft's audit
format. For authorized cleanup, retain accessible names, necessary explanations,
chart units and comparisons, and any visual encoding needed to understand the data.
Evaluate conflicting cleanup advice against those needs and the approved design.
Recheck the affected states in the target runtime after implementation.

## Website builds with design-taste-frontend

Hand a new or redesigned company or marketing website to design-taste-frontend
and follow its workflow instead of Craft's direction and prototype steps. In an
existing project it keeps the project's stack; an approved design or design system
still wins over a dealt palette, type pairing, or layout. It needs Node 22 or later
and Chrome, Edge, or Chromium, and writes `assets/`, `.taste-skill/`, and `shots/`
into the project; keep the last two out of commits. In Claude Code its finish
gate also runs as a Stop hook.

For a web audit, its `scripts/copy-lint.mjs` may run as a read-only diagnostic on
the built page. Report its hits in Craft's audit format. Do not run its gate, copy
its kit, or write `.taste-skill/` into the repository during an audit.
