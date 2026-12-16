# Hobbystrada — Design System V1.0

Use International Blue as the sole chromatic brand accent; keep marketplace surfaces neutral. Reserve blue for primary actions, links, selected states and focus. Preserve original imagery and meaningful status distinctions. Gradients are optional communication assets, not default UI. Use primary/secondary text for essential information; tertiary and lower tokens are decorative or disabled only. Use stroke-control for essential control boundaries and validate WCAG AA in context. Never use color alone to communicate state.

Use licensed local Suisse Intl Regular 400, Medium 500, Semibold 600; verify actual font metadata. Use fallback until fonts are supplied. Preserve semantic headings and responsive wrapping. Sizes are reference targets, not permission to change layout.

Buttons: primary blue, neutral inverse, secondary muted, outline transparent with accessible control border, ghost transparent with subtle hover, subtle selected fill, destructive error text/fill. Default radius 8px, reference heights 32/40/48px. Preserve existing dimensions and touch targets. Inputs: subtle fill, control border, 8px radius, blue focus outline, error state with text. Chips: full radius, neutral inactive, strong neutral or brand selected. Cards: 12px radius, subtle border, neutral image surface, medium title, semibold price. Badges: 4px radius, neutral metadata, semantic status only. Dialogs: elevated surface, 16px radius, restrained shadow. Preserve existing hover, pressed, focus-visible, selected, loading, disabled, error and success behavior. Spacing scale is for future use only; do not globally change padding, margins or grids.

Preserve all content, routes, layout, component composition, spacing, breakpoints, navigation, animations, user flows, functionality, APIs, authentication, authorization and data. No new components, dependencies or theme feature. Adapt existing shared components rather than replacing them. If visual targets conflict with layout or accessibility, report and seek approval. Reference examples are fictional and must not be copied into production.

## Brand and shared tokens

| Token | Value |
|---|---|
| blue-50 | #F0F2FF |
| blue-100 | #DCE2FF |
| blue-200 | #B9C5FF |
| blue-300 | #91A2FF |
| blue-400 | #6278FF |
| blue-500 | #263CFF |
| blue-600 | #1E30E5 |
| blue-700 | #1423B8 |
| blue-800 | #111D8A |
| blue-900 | #101754 |
| blue-950 | #0B1035 |
| font-primary | "Suisse Intl", "Helvetica Neue", Arial, sans-serif |
| font-regular | 400 |
| font-medium | 500 |
| font-semibold | 600 |
| radius-xs | 4px |
| radius-sm | 8px |
| radius-md | 12px |
| radius-lg | 16px |
| radius-xl | 24px |
| radius-full | 9999px |
| space-4 | 4px |
| space-8 | 8px |
| space-12 | 12px |
| space-16 | 16px |
| space-20 | 20px |
| space-24 | 24px |
| space-32 | 32px |
| space-40 | 40px |
| space-48 | 48px |
| space-64 | 64px |
| gradient-international | linear-gradient(135deg,#1423B8 0%,#263CFF 50%,#6885FF 100%) |
| gradient-atmosphere | linear-gradient(135deg,#DCE2FF 0%,#91A2FF 50%,#263CFF 100%) |
| gradient-midnight | linear-gradient(135deg,#101216 0%,#101754 50%,#263CFF 100%) |
| type-display-xl-size | 64px |
| type-display-xl-line | 1 |
| type-display-xl-weight | 500 |
| type-display-xl-tracking | -0.05em |
| type-display-l-size | 48px |
| type-display-l-line | 1 |
| type-display-l-weight | 500 |
| type-display-l-tracking | -0.045em |
| type-heading-1-size | 36px |
| type-heading-1-line | 1.1 |
| type-heading-1-weight | 500 |
| type-heading-1-tracking | -0.04em |
| type-heading-2-size | 28px |
| type-heading-2-line | 1.15 |
| type-heading-2-weight | 500 |
| type-heading-2-tracking | -0.03em |
| type-heading-3-size | 22px |
| type-heading-3-line | 1.2 |
| type-heading-3-weight | 500 |
| type-heading-3-tracking | -0.025em |
| type-heading-4-size | 18px |
| type-heading-4-line | 1.25 |
| type-heading-4-weight | 500 |
| type-heading-4-tracking | -0.02em |
| type-body-l-size | 16px |
| type-body-l-line | 1.5 |
| type-body-l-weight | 400 |
| type-body-l-tracking | -0.01em |
| type-body-m-size | 14px |
| type-body-m-line | 1.45 |
| type-body-m-weight | 400 |
| type-body-m-tracking | -0.01em |
| type-body-s-size | 13px |
| type-body-s-line | 1.4 |
| type-body-s-weight | 400 |
| type-body-s-tracking | -0.005em |
| type-caption-size | 12px |
| type-caption-line | 1.4 |
| type-caption-weight | 400 |
| type-caption-tracking | 0em |
| type-label-size | 12px |
| type-label-line | 1.3 |
| type-label-weight | 500 |
| type-label-tracking | 0em |
| type-button-size | 14px |
| type-button-line | 1.2 |
| type-button-weight | 500 |
| type-button-tracking | -0.01em |
| type-price-l-size | 20px |
| type-price-l-line | 1.2 |
| type-price-l-weight | 600 |
| type-price-l-tracking | -0.02em |
| type-price-m-size | 16px |
| type-price-m-line | 1.25 |
| type-price-m-weight | 600 |
| type-price-m-tracking | -0.015em |

## Theme tokens

| Token | Light | Dark |
|---|---|---|
| neutral-0 | #FFFFFF | #101216 |
| neutral-100 | #F7F8FB | #1A1C23 |
| neutral-200 | #EEF0F6 | #23242A |
| neutral-300 | #DDDFEA | #2C303B |
| neutral-400 | #C2C6D7 | #373E50 |
| neutral-500 | #9FA5BA | #4B546B |
| neutral-600 | #777D90 | #6D768E |
| neutral-700 | #525769 | #979FB9 |
| neutral-800 | #2D313F | #CED7EE |
| neutral-900 | #13151B | #FFFFFF |
| alpha-100 | #37509B0A | #BAC0EF0F |
| alpha-200 | #0C297E12 | #DED2F117 |
| alpha-300 | #0C1A6924 | #B9C9F72A |
| alpha-400 | #0111583D | #ACC2FD40 |
| alpha-500 | #02124961 | #B1C6FE5D |
| alpha-600 | #030E318A | #C4D3FE84 |
| alpha-700 | #010822AD | #D1DBFFB3 |
| alpha-800 | #020718D4 | #DDE6FFED |
| fill-base | var(--neutral-0) | var(--neutral-0) |
| fill-subtle | var(--neutral-100) | var(--neutral-100) |
| fill-muted | var(--neutral-200) | var(--neutral-200) |
| fill-moderate | var(--neutral-300) | var(--neutral-300) |
| fill-strong | var(--neutral-900) | var(--neutral-900) |
| fill-elevated | #FFFFFF | #2A2D37 |
| fill-brand | var(--blue-500) | var(--blue-500) |
| fill-brand-subtle | var(--blue-50) | var(--blue-900) |
| fill-brand-muted | var(--blue-100) | var(--blue-800) |
| text-primary | var(--neutral-900) | var(--neutral-900) |
| text-secondary | var(--neutral-700) | var(--neutral-700) |
| text-tertiary | var(--neutral-600) | var(--neutral-600) |
| text-quaternary | var(--neutral-500) | var(--neutral-500) |
| text-disabled | var(--neutral-500) | var(--neutral-500) |
| text-inverse | var(--neutral-0) | var(--neutral-0) |
| text-brand | var(--blue-500) | var(--blue-300) |
| text-on-brand | #FFFFFF | #FFFFFF |
| stroke-subtle | var(--alpha-200) | var(--alpha-200) |
| stroke-default | var(--alpha-300) | var(--alpha-300) |
| stroke-strong | var(--alpha-400) | var(--alpha-400) |
| stroke-control | #777D90 | #6D768E |
| stroke-focus | var(--blue-500) | var(--blue-300) |
| stroke-brand | var(--blue-500) | var(--blue-400) |
| stroke-inverse | var(--neutral-0) | var(--neutral-0) |
| action-primary | var(--blue-500) | var(--blue-500) |
| action-primary-hover | var(--blue-600) | var(--blue-600) |
| action-primary-pressed | var(--blue-700) | var(--blue-700) |
| action-on-primary | #FFFFFF | #FFFFFF |
| action-secondary | var(--neutral-200) | var(--neutral-200) |
| action-secondary-hover | var(--neutral-300) | var(--neutral-300) |
| action-secondary-pressed | var(--neutral-400) | var(--neutral-400) |
| action-on-secondary | var(--neutral-900) | var(--neutral-900) |
| action-neutral | var(--neutral-900) | var(--neutral-900) |
| action-on-neutral | var(--neutral-0) | var(--neutral-0) |
| action-disabled | var(--neutral-200) | var(--neutral-200) |
| action-selected | var(--blue-100) | var(--blue-900) |
| action-on-selected | var(--blue-700) | var(--blue-300) |
| status-success | #10B981 | #059669 |
| status-success-text | #047857 | #34D399 |
| status-success-subtle | #10B98114 | #10B98118 |
| status-warning | #F59E0B | #D98F0A |
| status-warning-text | #92400E | #FBBF24 |
| status-warning-subtle | #F59E0B1A | #F59E0B20 |
| status-error | #F43F5E | #D93655 |
| status-error-text | #BE123C | #FB7185 |
| status-error-subtle | #F43F5E12 | #F43F5E20 |
| status-info | #263CFF | #6278FF |
| status-info-text | #1423B8 | #91A2FF |
| status-info-subtle | #F0F2FF | #101754 |
