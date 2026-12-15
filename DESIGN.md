---
name: Frulli
description: A Polish smoothie recipe with scroll-controlled food photography.
colors:
  jam: "#8d0b38"
  juice: "#e62051"
  ink: "#710e2f"
  paper: "#ffced9"
  cream: "#fff3e7"
  pill-text: "#fff7ec"
  pill-hover: "#ad1243"
typography:
  display:
    fontFamily: "Caprasimo, Georgia, serif"
    fontSize: "min(11.6vw, 20.25dvh)"
    fontWeight: 400
    lineHeight: 0.855
    letterSpacing: "-.038em"
  headline:
    fontFamily: "Caprasimo, Georgia, serif"
    fontSize: "clamp(52px, 6.4vw, 104px)"
    fontWeight: 400
    lineHeight: 0.93
    letterSpacing: "-.038em"
  note:
    fontFamily: "Caveat, cursive"
    fontSize: "clamp(23px, min(2.3vw, 4.15dvh), 56px)"
    fontWeight: 650
    lineHeight: 1
  body:
    fontFamily: "Figtree, sans-serif"
    fontSize: "100%"
    fontWeight: 550
    lineHeight: 1.45
  navigation:
    fontFamily: "Figtree, sans-serif"
    fontSize: "clamp(15px, 1.12vw, 22px)"
    fontWeight: 660
    lineHeight: 1.45
  action:
    fontFamily: "Figtree, sans-serif"
    fontSize: "clamp(14px, 1.085vw, 21px)"
    fontWeight: 700
    lineHeight: 1.2
  ingredient:
    fontFamily: "Figtree, sans-serif"
    fontSize: "clamp(17px, 1.3vw, 22px)"
    fontWeight: 550
    lineHeight: 1.45
rounded:
  pill: "3em"
  circle: "50%"
spacing:
  gutter: "clamp(24px, 4.65vw, 128px)"
  bar: "clamp(22px, 4svh, 64px)"
  inline: ".6em"
components:
  primary:
    backgroundColor: "{colors.jam}"
    textColor: "{colors.pill-text}"
    typography: "{typography.action}"
    rounded: "{rounded.pill}"
    padding: "1em 1.55em"
  primary-hover:
    backgroundColor: "{colors.pill-hover}"
  text-action:
    textColor: "{colors.ink}"
  text-action-hover:
    textColor: "{colors.juice}"
  navigation:
    textColor: "{colors.ink}"
    typography: "{typography.navigation}"
    height: "46px"
  cue:
    backgroundColor: "{colors.jam}"
    rounded: "{rounded.circle}"
    size: "clamp(47px, 6.5dvh, 80px)"
  sound:
    textColor: "{colors.ink}"
    rounded: "{rounded.circle}"
    size: "clamp(42px, 3vw, 56px)"
  sound-on:
    backgroundColor: "{colors.jam}"
    textColor: "{colors.cream}"
  portion:
    textColor: "{colors.ink}"
    rounded: "{rounded.circle}"
    size: "2.5em"
  portion-hover:
    backgroundColor: "{colors.jam}"
    textColor: "{colors.cream}"
  ingredients:
    textColor: "{colors.ink}"
    typography: "{typography.ingredient}"
---

# Design System: Frulli

## Overview

**Creative North Star: "Breakfast in a freeze-frame"**

Fruit, mint and oats hang in soft pink light. A tilted title fills the space between them. Small handwritten arrows link each name to the food it describes.

Scrolling moves the ingredients through the blender and into the glass. The recipe settles onto a cream background with straight rows and generous space around the quantities.

**Key Characteristics:**
- Individual food photographs at different depths
- Two colors within a single headline
- Handwritten pointers and curved pen strokes
- A readable recipe independent of motion

## Colors

### Primary
Deep raspberry jam carries the wordmark, opening words and filled controls. The pill lightens on hover and keeps its warm ivory lettering.

### Secondary
Bright raspberry juice picks out the second part of a heading, the active underline and small drawn accents.

### Neutral
Burgundy ink keeps instructions and controls legible on pink paper and cream. The stage brightens toward the center and warms to peach during mixing.

**The Two-Color Rule.** Begin a large phrase in jam and finish it in juice. Keep measurements in ink.

## Typography

Caprasimo sets the display and recipe headings with close tracking and tight lines. The local font declaration uses Fraunces for extended Latin characters. Preserve that mapping for Polish text.

Caveat labels individual ingredients. Figtree carries navigation, controls and instructions. Recipe directions use a more open line height (1.55). Quantities use heavier tabular figures (770).

## Layout

A sticky stage fills the viewport. The masthead, lower controls and footer share side gutters. Wide layouts place chapter words on either side of the subject. Square and portrait layouts move the words above it and reposition the food around the title.

The recipe pairs a photograph and text in two columns (1.1fr and 1fr), with a 5% gap and a maximum total width of 1480px. At 820px and below, the photograph stacks above the text and the chapter navigation hides. The recipe link stays visible. At 650px and below, side gutters become 5.7vw.

## Elevation & Depth

Cropped edges, selective blur and soft shadows separate the food from the background. The blender and glass cast a shadow beneath their bases. Controls have no box shadows.

**The Focus Rule.** Keep lettering and controls sharp as ingredients move in and out of focus.

## Shapes

Use pills for labeled primary actions and circles for the waveform, arrow and portion controls. Icons have rounded strokes. A shallow wave joins the stage to the recipe. Fine horizontal lines separate ingredients.

## Components

- **Primary actions** pair an outline icon with a label. Hover lifts the pill (2px). Press reduces its scale to 96%. Print and replay use plain text and an icon.
- **Chapter navigation** draws a curved underline on hover and under the current step. The lower counter pairs tabular digits with a progress line.
- **Scroll cue** names the next action. Its arrow moves beside the label after the opening scene. The sound toggle fills when active and animates its waveform.
- **Recipe controls** adjust one to eight servings. The unavailable button dims at either limit. Quantities align to the right and stay together with their units.
- **Keyboard focus** uses a solid dark outline (3px) separated from the control by 5px.

## Do's and Don'ts

### Do
- **Do** keep pointers close to the ingredients they identify.
- **Do** preserve a direct route to the recipe and show still frames for reduced motion.

### Don't
- **Don't** use handwriting for quantities or preparation instructions.
- **Don't** let the blender or glass cover the chapter words.
