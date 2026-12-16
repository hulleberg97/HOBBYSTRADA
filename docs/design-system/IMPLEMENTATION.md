# Implementation prompts

Copy one phase at a time into Claude. Attach or place the reference files in the repository.

## 1. Audit only

Use DESIGN_SYSTEM.md, tokens.css and design-system.html as approved visual references. Inspect framework, styling architecture, existing tokens, fonts, shared components, theme modes, responsive constraints and functional color distinctions. List relevant files and risks. Do not edit files. Preserve existing content, layout, spacing, responsive behavior, functionality and data. Do not make unrelated changes. Report results and stop for approval before the next phase. Do not merge or deploy without explicit approval.

## 2. Prepare isolated preview

Use DESIGN_SYSTEM.md, tokens.css and design-system.html as approved visual references. Check clean working tree, preserve existing work, create visual-identity-v1 from stable branch, capture baseline screenshots at existing breakpoints and representative states. Use safe test data. Confirm preview workflow. Preserve existing content, layout, spacing, responsive behavior, functionality and data. Do not make unrelated changes. Report results and stop for approval before the next phase. Do not merge or deploy without explicit approval.

## 3. Global foundation

Use DESIGN_SYSTEM.md, tokens.css and design-system.html as approved visual references. Map reference tokens to existing architecture; avoid duplicate systems. Load licensed local fonts with verified weights. Apply global color and typography only. Report wrapping or clipping. Do not add theme switching. Preserve existing content, layout, spacing, responsive behavior, functionality and data. Do not make unrelated changes. Report results and stop for approval before the next phase. Do not merge or deploy without explicit approval.

## 4. Shared components

Use DESIGN_SYSTEM.md, tokens.css and design-system.html as approved visual references. Refine existing buttons, inputs, filters, cards, badges, menus, dialogs, notifications and other existing components. Match HTML styling without copying example markup or content. Preserve dimensions and behavior. Preserve existing content, layout, spacing, responsive behavior, functionality and data. Do not make unrelated changes. Report results and stop for approval before the next phase. Do not merge or deploy without explicit approval.

## 5. Page review

Use DESIGN_SYSTEM.md, tokens.css and design-system.html as approved visual references. Compare actual preview with baseline and design reference. Correct visual inconsistencies only. Report conflicts and request approval. Preserve existing content, layout, spacing, responsive behavior, functionality and data. Do not make unrelated changes. Report results and stop for approval before the next phase. Do not merge or deploy without explicit approval.

## 6. Regression QA

Use DESIGN_SYSTEM.md, tokens.css and design-system.html as approved visual references. Run existing build, lint, type checks and tests. Inspect Git diff. Compare desktop/tablet/mobile and supported themes. Test existing journeys using safe accounts and data. Verify contrast, keyboard focus, font loading, overflow and console errors. Report modified files, screenshots, results and unresolved issues. Preserve existing content, layout, spacing, responsive behavior, functionality and data. Do not make unrelated changes. Report results and stop for approval before the next phase. Do not merge or deploy without explicit approval.

## 7. Release

Use DESIGN_SYSTEM.md, tokens.css and design-system.html as approved visual references. Only after explicit approval, use existing merge and deployment workflow. Confirm rollback procedure, verify production styling and critical functionality. Preserve existing content, layout, spacing, responsive behavior, functionality and data. Do not make unrelated changes. Report results and stop for approval before the next phase. Do not merge or deploy without explicit approval.