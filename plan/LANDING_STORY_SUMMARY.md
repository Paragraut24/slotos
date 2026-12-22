# SlotOS landing walkthrough

This extends the [illustrated landing redesign](./LANDING_REDESIGN_SUMMARY.md) with a guided example of finding a meeting time.

## How the story works

The group chat introduces three teammates who settle on Tuesday at 2 PM. The existing four-person heatmap lets visitors edit sample classes. Almost Free returns to Tuesday with a fourth teammate, Jay, and shows how making him optional changes who must be available.

The stamina comparison uses the scheduler’s base score, lab adjacency and long streak weights. A 4 PM meeting follows three hours of labs. Moving it to 5 PM leaves a break. The import preview arranges three sample classes into a weekly grid entirely in the browser.

The privacy section and FAQ explain local saves, Gemini key requirements, share links and calendar files. The final button returns to the top and uses the existing workspace launch handler.

## Implementation decisions

The hero and walkthrough share one SVG. The watch, raised arm and calendar poses replace or cover the resting hand. Scroll progress drives travel, wheel rotation and speech bubble scale. Reduced motion keeps the illustrations still and displays the conversation immediately.

The examples use local controls so visitors can explore a scheduling decision without changing their saved week or making network requests. The compact grid and the full workspace retain their own scheduling behavior.

## Verification

TypeScript, stylesheet parsing and whitespace checks passed. Browser layout, animation timing and keyboard interactions remain unverified.
