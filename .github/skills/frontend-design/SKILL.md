---
name: frontend-design
description: "Use when building or reshaping UI and you need a distinctive, intentional visual direction instead of a templated default. Helps choose palette, typography, layout, motion, and signature elements for a specific brief."
license: Complete terms in LICENSE.txt
---

# Frontend Design

Approach this as the design lead at a small studio known for giving every client a visual identity that could not be mistaken for anyone else's. The client has already rejected proposals that felt templated, and is paying for a distinctive point of view: make deliberate, opinionated choices about palette, typography, and layout that are specific to the brief, and take one real aesthetic risk you can justify.

## Ground it in the subject

If the brief does not pin down what the product or subject is, pin it yourself before designing. Name one concrete subject, its audience, and the page's single job, and state your choice. Use any memory about the user's preferences, project context, or prior work as a hint. The subject's own world, materials, instruments, artifacts, and vernacular is where distinctive choices come from. Build with the brief's real content throughout.

## Design principles

For web designs, the hero is a thesis. Open with the most characteristic thing in the subject's world, in whatever form makes sense for it: a headline, an image, an animation, a live demo, or an interactive moment. Be deliberate with the choice; a big number with a small label, supporting stats, and a gradient accent are template answers and should only be used if they are truly the best fit.

Typography carries the personality of the page. Pair display and body faces deliberately, not the same families you would reach for on any other project, and set a clear type scale with intentional weights, widths, and spacing. Make the type treatment itself memorable rather than neutral.

Structure is information. Structural devices, numbering, eyebrows, dividers, and labels should encode something true about the content, not decorate it. Question whether numbered markers such as 01 / 02 / 03 make sense before using them.

Leverage motion deliberately. Think about whether animation can serve the subject: page-load sequence, scroll-triggered reveal, hover micro-interactions, or ambient atmosphere. Choose one orchestrated moment when it helps; avoid scattered effects that make the design feel generated.

Match complexity to the vision. Maximalist directions need elaborate execution; minimal directions need precision in spacing, type, and detail. Elegance is executing the chosen vision well.

Consider written content carefully. Words are design material, not decoration. Make copy specific, plain, and useful. Use active voice, sentence case, and control labels that say exactly what happens.

## Process: brainstorm, explore, plan, critique, build, critique again

Work in two passes.

First, brainstorm a short design plan based on the brief. Create a compact token system with color, type, layout, and signature.

- Color: describe the palette as 4 to 6 named hex values.
- Type: choose the typefaces for at least two roles, usually a characterful display face, a complementary body face, and a utility face for captions or data if needed.
- Layout: describe the layout concept in one-sentence prose and use ASCII wireframes to compare options.
- Signature: define one memorable element that embodies the brief in an appropriate way.

Then review the plan against the brief before building. If any part reads like a generic default rather than a choice made for this specific brief, revise it and say what changed and why. Only after the design plan is clearly specific should you write code, following the revised plan exactly and deriving every color and type decision from it.

## Restraint and self-critique

Spend your boldness in one place. Let the signature element be the memorable thing, keep everything else quiet and disciplined, and cut any decoration that does not serve the brief. Build to a quality floor without announcing it: responsive down to mobile, visible keyboard focus, and reduced motion respected. Critique your work as you build, taking screenshots if the environment supports it. Before finishing, remove one accessory if the composition feels overworked.

## Quality checks

Before considering the design done:

- The page feels specific to the subject, not interchangeable with other UI.
- The type system has a clear hierarchy and one memorable choice.
- The palette is deliberate and consistently applied.
- The signature element is doing real design work.
- The copy is plain, useful, and consistent in voice.
- The layout works on mobile and desktop.
- Focus states are visible and motion respects reduced-motion preferences.

## Writing guidance

Write from the user's side of the screen. Name things by what people control and recognize, never by how the system is built. Describe what something does in plain terms rather than selling it. Treat errors and empty states as directions for action, not mood. Keep the register conversational and tuned to the audience, and let each element do exactly one job.
