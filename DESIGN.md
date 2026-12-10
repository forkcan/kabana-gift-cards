# Design

Inherited from kabana.house and extended for the gift card flow. The tokens live in `app/globals.css` under `:root`.

## Colour
- Ground: cream `#F8F3E0`. Form surface: paper `#FFFCF0`. Text: ink `#241A10`, secondary `#5A4A38`.
- Accent: orange `#FF5833`, used for the primary action, the selected amount and the marquee band.
- Card: slate `#233C3F`, with sky `#96DEEA`, butter `#FDEDA0`, mint `#B5ECD0`, peach `#FFD8AD` and orange doodles. Lilac `#DAB2EA` is used for one icon only.
- States: error `#B3261E`, WhatsApp green `#25D366` (on its icon only).

## Type
- Display: Londrina Solid 900 for headlines, card values and totals; 400 for step headings and the card tag.
- Body: Figtree 400–700, standing in for kabana.house's licensed CDA Independence. Numerals are tabular wherever there are amounts, codes or phone numbers.

## Shape and depth
- 2px ink borders on interactive surfaces. Pills for buttons and chips. 12px fields, 18–28px panels.
- The primary button and the selected chip lift with a `3px 4px 0` ink shadow, as on kabana.house. On press, the button drops into its shadow.

## Shapes
- Only Kabana House's own brand shapes (from `a38/Guide/elements.ai`) are used, kept as vector paths in `components/kabana-shapes.ts` and drawn through `<Shape name=…>`. Don't draw new ones.

## Signature
- The gift card is the product shot. It is drawn in code and updates live from the form; on payment, the code is revealed with a blur-in.
- The orange band at a slight tilt scrolls venue words, as on kabana.house. It stops under reduced motion.
