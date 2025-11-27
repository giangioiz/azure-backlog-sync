---
title: "Fix login button alignment on mobile devices"
status: "In Progress"
assignee: [john.doe]
labels: [bug, ui, mobile]
dependencies: [task-1, task-5]
createdDate: 2025-11-27 10:30
updatedDate: 2025-11-27 14:45
priority: high
---

## Description

The login button on mobile devices appears misaligned when the keyboard is open. This affects user experience on iOS and Android devices. The issue occurs in landscape orientation on devices with notches.

Testing shows the problem affects:
- iPhone 14 Pro
- Samsung Galaxy S23
- Pixel 7

## Acceptance Criteria

- Login button is properly centered on all mobile devices
- Button remains visible when virtual keyboard is open
- Layout works in both portrait and landscape orientations
- No layout shift occurs when keyboard appears/disappears
- Tested on at least 3 different mobile devices

## Implementation Plan

1. Review current CSS media queries for mobile breakpoints
2. Inspect layout shift behavior with DevTools
3. Implement fix using:
   - `position: fixed` or `position: sticky` for button
   - Proper `bottom`/`top` positioning
   - `safe-area-inset` for notch-aware devices
4. Test across multiple devices and orientations
5. Add regression test for mobile layout
6. Deploy to staging and verify with QA

## Implementation Notes

- The issue seems to be related to viewport height changes when keyboard appears
- Using `window.visualViewport` API might help detect keyboard state
- Consider using `@supports (padding: max(0px))` for safe-area support
- Current approach in `styles.css` lines 245-255 may need revision
- Verify compatibility with older iOS versions (iOS 12+)
- Animation performance should be tested with Lighthouse
