study-note slide decks for Systems in UI.
Agent was out of tokens to write a better readme ʅ(°_°)ʃ

## Run locally

From this directory, start a web server:

```sh
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Deck design guidelines

Keep the shared visual language restrained: warm neutral backgrounds, dark typography, fine borders, generous whitespace, and minimal decoration. Consistency comes from the type, spacing, color, and border system—not from forcing every slide into the same composition.

### Required rules

- Treat each slide as a responsive editorial webpage, not a rigid title-plus-paragraph template. Choose the composition that best explains the content.
- Maintain clear text roles: eyebrow or context, editorial headline, concise lead, supporting detail, and a takeaway or next-step line.
- Keep body copy comfortably readable. Never shrink text merely to make a long paragraph fit; edit, structure, or reflow the content instead.
- Break dense explanations into scannable structures: short lead copy, definitions or glossary rows, comparisons, pull quotes, labeled examples, and short closing takeaways. Avoid long uninterrupted paragraphs, especially beside large visuals.
- Make diagrams carry the explanation. Place labels, measurements, and annotations close to the visual evidence they describe so readers do not have to cross-reference distant copy.
- Use the established monospace code treatment for exact technical values such as `8px`, `24px`, `48px`, formulas, tokens, and property names. Use it selectively—not as general emphasis.
- Preserve generous whitespace, but use it to strengthen hierarchy and relationships. Do not leave explanatory visuals disconnected from their copy.
- Reflow responsively like a webpage: columns may stack, example grids may become 2×2, and spacing or type may tighten while retaining hierarchy. Important text must never be clipped or hidden.
- Before completion, visually inspect every slide after animations settle. Check important layouts at both desktop and narrow/mobile viewport sizes.

### Optional composition patterns

Use these when they clarify the material; they are not mandatory slide templates:

- editorial story with lead, supporting detail, and a closing statement
- glossary or definition rows
- side-by-side comparison
- labeled visual-example grid
- pull quote or formula between shorter passages
- diagram-led explanation with nearby measurements

### Preferred pattern example

Eyebrow → editorial headline + concise lead → labeled visual examples → short explanatory close → next-deck takeaway.
