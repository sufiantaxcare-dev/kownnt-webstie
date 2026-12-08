# Header and dropdown menu: design plan

Status: built 8 December 2026 (uncommitted).

## What the research says

- **Nielsen Norman Group, "Mega Menus Work Well":** group the links under clear headings, keep each panel short, and don't make users hunt. Only open a panel after the pointer has rested on the menu item for a moment (about half a second), so it doesn't flash open when the mouse just passes over. Use pictures only where they help people recognise the choice.
- **Baymard Institute, "Dropdown menu flickering":** wait 300–500 ms before opening, and close only after a short wait, so the panel stays open while the pointer moves diagonally into it. Once one panel is open, switch to the next one straight away.
- **Smashing Magazine, "When hover menus fail":** a click must also open the menu (touch screens, keyboards), and the panel must sit right under the menu item, with no gap the pointer can fall through.
- **What professional sites do (Stripe, Notion, HubSpot; the owner's example):** a light panel that stands out against the page, rounded corners and a soft shadow. Each link is a row: a small square picture or icon, a bold name and one grey line of text, so the panel can be read at a glance. A quiet footer strip in the panel links to the overview page.

## The plan

1. **One row per link.** Square photo (64 px, rounded) on the left, the name (bold) and one line of text (grey) on the right. The whole row is clickable, with a soft highlight on hover. This replaces the large photo cards.
2. **Light panel against the dark page.** White panel, 16 px corners, a soft deep shadow, sitting 8 px under the menu item with an invisible bridge so the pointer can't fall into the gap. It opens with a short fade-and-rise animation.
3. **Width follows the content.** Up to three links fit in one column (about 420 px wide). Four or more links go into two columns (about 720 px).
4. **Footer strip.** Where a group has an overview page ("See the whole product tour"), it sits in a pale grey strip across the bottom of the panel.
5. **Hover timing.**
   - The panel opens after the pointer rests for 200 ms. Clicking, tapping or pressing Enter opens it at once.
   - When another panel is already open, the new one replaces it straight away.
   - The panel closes 250 ms after the pointer leaves, and stays open if the pointer comes back in time.
6. **Keyboard and screen readers (unchanged).** The menu items are buttons with `aria-expanded`. Esc closes the panel and returns focus to the button. Moving focus away also closes it. Photos are decorative, with empty alt text.
7. **Phone menu (unchanged).** It stays a text list that unfolds, which is quicker on a small screen.
8. **Photos.** These are Pexels photos, free to use. They are cropped to 160×160 squares and saved as webp in `public/images/menu/`. Each page sets its photo in `src/content/pages.ts` (`image`). A page with no photo gets a plain brand-coloured tile.
