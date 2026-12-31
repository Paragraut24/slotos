# Mistake Log

### Static portrait missed the character's motion
**Problem:** The first illustration had realistic proportions and no moving parts, which missed the playful silhouette and jumps in the reference.
**Context:** SlotOS landing page, initial artwork for the professional character.
**Solution:** Inspect multiple frames of the reference and build the character with separate SVG groups for the head, legs and skateboard. Check the riding and jumping poses side by side.
**Date:** 2026-12-22

### PowerPoint finalizer could not publish via hard link
**Problem:** The presentation passed package, layout, and import validation, but the Windows workspace sandbox rejected the hard link used for publication.
**Context:** SlotOS judges' PowerPoint under docs/.
**Solution:** Copy the validated candidate to the requested output using a no-overwrite file copy and verify matching SHA-256 hashes.
**Date:** 2026-12-22
