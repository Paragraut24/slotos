# SlotOS illustrated landing page

This redesign follows the [SlotOS build summary](./BUILD_SUMMARY.md). It updates the entry screen for the team scheduler.

## What changed

The landing page opens with a full-width question and an illustrated professional riding a skateboard. The header opens or resumes the workspace. The hero offers the five-member demo and the Find-a-Time grid. The guide pairs three scheduling steps with the existing interactive four-person preview.

## How it works

- [LandingPage.tsx](../src/components/landing/LandingPage.tsx) delegates the three workspace actions to the callbacks supplied by App. The preview manages its own sample cells.
- [SkatingMascot.tsx](../src/components/landing/SkatingMascot.tsx) maps horizontal pointer position to a spring between the ends of the track. Velocity sets the direction and lean. Wheel rotation follows distance along the track. After 1.8 seconds of inactivity the character cruises automatically. Touch input leaves scrolling available.
- [LandingPage.css](../src/components/landing/LandingPage.css) coordinates the crouch, jump, leg kick and board tilt in one 4.6-second cycle. The pause control freezes travel and the pose. Reduced motion displays a stationary character. Pausing or leaving the page removes the pointer listener.

## Design problems and solutions

The first portrait used realistic proportions and a static pose. In the recording, the head dominates the silhouette and the legs separate during jumps. An original layered SVG gives the face, coat, legs and skateboard individual motion while keeping the suit easy to recognize.

On phones, the controls sit above the skater. The track reserves space for the jump based on the illustration width and the board's bottom offset. The track endpoints also account for half the illustration width on each side.

## Verification

TypeScript passed with no emit. Two poses were inspected as standalone artwork. In-browser layout, motion and interactions still need a visual check.
