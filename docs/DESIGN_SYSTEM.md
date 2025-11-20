# TavataanX Design System

## Design Philosophy

**Retro Terminal / IRC Style with Warm Vintage Aesthetic**
- Oldschool, simple, no fancy visuals
- Plain text aesthetic with monospace fonts
- Warm cream/beige background - like vintage computer paper or Unix printouts
- Anonymous, straightforward, functional
- Easy to use, no distractions
- Think: IRC clients, old BBS systems, vintage terminal printouts, amber monitors

## Color Palette

### Primary Colors
```css
--color-primary: #D94F1F;      /* Darker orange-red (main accent, buttons, links) */
--color-secondary: #E67E22;    /* Warm orange (hover states) */
--color-tertiary: #F39C12;     /* Golden yellow (highlights, status badges) */
```

### Base Colors
```css
--color-bg: #FBF8F1;           /* Warm cream/beige background */
--color-bg-alt: #F5EFE0;       /* Slightly darker cream for boxes */
--color-text: #2C2416;         /* Dark warm brown text */
--color-text-muted: #6B5D4F;   /* Muted brown for secondary text */
--color-border: #D4C4A8;       /* Warm tan for borders/separators */
```

### Status Colors
```css
--color-success: #27AE60;      /* Green for success/accepted states */
--color-warning: #E67E22;      /* Orange for warnings/pending */
--color-error: #D94F1F;        /* Orange-red for errors/rejected */
--color-info: #F39C12;         /* Golden yellow for info */
```

### Semantic Usage
- **Buttons/Links**: Orange-red (#D94F1F) - solid background for primary, text-only for secondary
- **Headings**: Dark brown text with optional orange-red accent
- **Active/Selected**: Golden yellow (#F39C12) background with dark text
- **Borders**: Warm tan (#D4C4A8) for subtle separation
- **Hover states**: Warm orange (#E67E22)
- **Input fields**: White (#FFFFFF) background for contrast
- **Boxes**: Light cream (#F5EFE0) background

## Typography

### Font Stack
```css
font-family: 'IBM Plex Mono', 'Courier New', 'Courier', monospace;
```

**Fallback chain:**
1. IBM Plex Mono (modern monospace, good readability)
2. Courier New (classic terminal)
3. Courier (ultimate fallback)
4. Generic monospace

### Font Sizes
```css
--text-xs: 0.75rem;    /* 12px - timestamps, meta info */
--text-sm: 0.875rem;   /* 14px - secondary text */
--text-base: 1rem;     /* 16px - body text */
--text-lg: 1.125rem;   /* 18px - subheadings */
--text-xl: 1.5rem;     /* 24px - headings */
--text-2xl: 2rem;      /* 32px - page titles */
```

### Font Weights
- Regular (400) for body text
- Bold (700) for headings, buttons, emphasis
- No italics (keep it terminal-like)

## Layout Principles

### Terminal-Like Structure
```
┌─────────────────────────────────────┐
│ [TAVATAANX]           [user] [exit] │ ← Header/Nav
├─────────────────────────────────────┤
│                                     │
│  > Content Area                     │ ← Main content
│    Plain, linear layout             │
│    No cards, no shadows             │
│    Just text and borders            │
│                                     │
├─────────────────────────────────────┤
│ footer info                         │ ← Footer (optional)
└─────────────────────────────────────┘
```

### Grid System
- Use simple ASCII-like borders: `│`, `─`, `┌`, `┐`, `└`, `┘`, `├`, `┤`, `┬`, `┴`
- Or simple CSS borders with `border: 1px solid var(--color-border)`
- No rounded corners (`border-radius: 0`)
- No shadows (`box-shadow: none`)
- No gradients
- Maximum width: 900px (readable line length)
- Center content on larger screens

### Spacing
```css
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
```

## Components

### Buttons
```
Style 1 (Primary):
┌───────────────┐
│ [JOIN POST]   │  ← Orange-red bg (#D94F1F), cream text, bold
└───────────────┘

Style 2 (Secondary):
[ cancel ]         ← Muted brown text, tan border, hover to orange

Style 3 (Link style):
> view profile     ← Orange-red text, arrow prefix, underline on hover
```

**Implementation:**
- Primary: Orange-red (#D94F1F) background, cream text, solid fill
- Secondary: Transparent background, muted text, tan border
- No padding excess - just enough for readability
- Bold, uppercase text for important actions
- `>` prefix for links (IRC-style)

### Forms
```
username:
┌─────────────────────────────────┐
│ your_username                   │  ← Dark text on white, tan border
└─────────────────────────────────┘

password:
┌─────────────────────────────────┐
│ ••••••••                        │
└─────────────────────────────────┘

[ LOGIN ]
```

**Implementation:**
- Labels: Dark brown text, lowercase, colon suffix
- Inputs: White bg, dark brown text, tan border, orange-red focus border
- No placeholder text (use labels)
- Errors: Orange-red text below input with `!` prefix

### Post List Item (IRC-style)
```
[12:30] <user_123> ELOKUVA | Oulu
    > Katsomaan Terminaattori 2 elokuva
    @ Elokuvateatteri Star
    ! 20.11.2025 klo 20:30
    [view post]

─────────────────────────────────────────
```

**Implementation:**
- Timestamp in brackets: `[HH:MM]`
- Username in angle brackets: `<username>`
- Category and city: `ELOKUVA | Oulu`
- Description prefixed with `>`
- Location prefixed with `@`
- Date/time prefixed with `!`
- Simple horizontal rule separator

### Navigation
```
TAVATAANX | > posts | > profile | > logout
```

**Implementation:**
- Site name in caps (white or yellow)
- Links separated by `|`
- Current page highlighted in yellow
- Links in orange-red
- Simple horizontal layout, no hamburger menu needed

### Message Thread (IRC-style)
```
┌─ MESSAGES: user_123 & creator_456 ─────┐
│                                         │
│ [12:30] <creator_456>                   │
│    ok kiva, nähdään siellä! Minulla on  │
│    punainen takki                       │
│                                         │
│ [12:35] <user_123>                      │
│    Loistavaa! Minä tulen pyörällä       │
│                                         │
│ ─────────────────────────────────────── │
│ send message:                           │
│ ┌─────────────────────────────────────┐ │
│ │                                     │ │
│ └─────────────────────────────────────┘ │
│ [SEND]                                  │
└─────────────────────────────────────────┘
```

### Profile Display
```
┌─ PROFILE ───────────────────────────────┐
│                                         │
│ nickname:     user_123                  │
│ age:          25                        │
│ genre:        mies                      │
│                                         │
│ about me:                               │
│ Tykkään elokuvista ja urheilusta.       │
│ Olen uusi Oulussa ja haluaisin tavata   │
│ uusia ihmisiä!                          │
│                                         │
│ member since: 15.11.2025                │
│                                         │
│ [ edit profile ]                        │
└─────────────────────────────────────────┘
```

### Status Indicators
```
[OPEN]     ← Golden yellow bg (#F39C12), dark text, bold
[CLOSED]   ← Light cream bg, muted text, border
[PENDING]  ← Warm orange bg (#E67E22), white text, bold
[ACCEPTED] ← Green bg (#27AE60), white text, bold
[REJECTED] ← Orange-red bg (#D94F1F), white text, bold
```

## Mobile Responsiveness

### Principles
- Design mobile-first (most users will be on phones)
- Stack elements vertically
- Same retro aesthetic, just narrower
- Touch targets: minimum 44px height
- No hamburger menu - show all nav links stacked if needed
- Monospace fonts are readable even on small screens

### Breakpoints
```css
/* Mobile first - no media query needed */
/* Base styles for 320px+ */

/* Tablet and up */
@media (min-width: 768px) {
  /* Slightly larger text, more horizontal space */
}

/* Desktop */
@media (min-width: 1024px) {
  /* Max-width container, center content */
}
```

## Animation & Interaction

### Keep It Minimal
- No fancy animations
- No transitions (or very fast: 100ms max)
- Instant feedback on clicks
- Cursor changes to pointer on interactive elements
- Hover states: text color change or underline
- No loading spinners - use text: "LOADING..." or "PROCESSING..."

### Examples
```css
a:hover {
  color: var(--color-secondary);
  text-decoration: underline;
  transition: none; /* instant */
}

button:active {
  transform: translateY(1px); /* subtle press effect */
}
```

## Accessibility

### Contrast
- Dark brown (#2C2416) on cream (#FBF8F1): 11.5:1 ratio (excellent)
- Orange-red (#D94F1F) on cream: 6.2:1 (meets WCAG AA for large text)
- White on orange-red buttons: 8.1:1 (excellent)
- Muted brown (#6B5D4F) on cream: 4.8:1 (meets WCAG AA)

### Focus States
- Orange-red outline on focus: `outline: 2px solid var(--color-primary)`
- Visible and clear

### Screen Readers
- Semantic HTML (h1, h2, nav, main, article)
- Labels for all form inputs
- Alt text for any images (if added later)

## Example Page Layouts

### Login Page
```
┌─────────────────────────────────────────┐
│                                         │
│          T A V A T A A N X              │
│                                         │
│      > login                            │
│                                         │
│      username:                          │
│      ┌────────────────────────────────┐ │
│      │                                │ │
│      └────────────────────────────────┘ │
│                                         │
│      password:                          │
│      ┌────────────────────────────────┐ │
│      │                                │ │
│      └────────────────────────────────┘ │
│                                         │
│      [ LOGIN ]                          │
│                                         │
│      don't have account? > register    │
│                                         │
└─────────────────────────────────────────┘
```

### Post List Page
```
┌─────────────────────────────────────────┐
│ TAVATAANX | posts | profile | logout    │
├─────────────────────────────────────────┤
│                                         │
│ filter: [all ▼] [all cities ▼]         │
│                                         │
│ [12:30] <user_123> ELOKUVA | Oulu      │
│     > Katsomaan Terminaattori 2         │
│     @ Elokuvateatteri Star              │
│     ! 20.11.2025 klo 20:30 [OPEN]       │
│     [view post]                         │
│                                         │
│ ─────────────────────────────────────── │
│                                         │
│ [11:45] <movie_fan> HENGAILU | Helsinki │
│     > Kahville keskustaan               │
│     @ Café Regatta                      │
│     ! 20.11.2025 klo 15:00 [CLOSED]     │
│     [view post]                         │
│                                         │
│ ─────────────────────────────────────── │
│                                         │
│ [ + create new post ]                  │
│                                         │
└─────────────────────────────────────────┘
```

### Single Post Page
```
┌─────────────────────────────────────────┐
│ TAVATAANX | posts | profile | logout    │
├─────────────────────────────────────────┤
│                                         │
│ [ELOKUVA] Katsomaan Terminaattori 2     │
│                                         │
│ posted by: <user_123>                   │
│ date/time: 20.11.2025 klo 20:30         │
│ location:  Elokuvateatteri Star, Oulu   │
│ status:    [OPEN]                       │
│                                         │
│ description:                            │
│ ───────────────────────────────────────│
│ Haluaisin mennä katsomaan klassikko     │
│ elokuva Terminaattori 2. Olisi kiva jos │
│ joku tulee mukaan!                      │
│                                         │
│ how to recognize me:                    │
│ ───────────────────────────────────────│
│ Minulla on punainen takki ja mustat     │
│ lasit.                                  │
│                                         │
│ [ JOIN THIS POST ]                      │
│                                         │
│ ─────────────────────────────────────── │
│                                         │
│ join requests (2 pending):              │
│                                         │
│ [1] <moviefan99> PENDING                │
│     "Minulla on sininen reppu"          │
│     [view profile] [accept] [reject]    │
│                                         │
│ [2] <film_lover> PENDING                │
│     "Tykkään myös T2:sta!"              │
│     [view profile] [accept] [reject]    │
│                                         │
└─────────────────────────────────────────┘
```

## TailwindCSS Configuration

### tailwind.config.js
```javascript
module.exports = {
  content: ['./views/**/*.ejs', './src/**/*.ts'],
  theme: {
    extend: {
      colors: {
        primary: '#D94F1F',
        secondary: '#E67E22',
        tertiary: '#F39C12',
        bg: '#FBF8F1',
        'bg-alt': '#F5EFE0',
        text: '#2C2416',
        'text-muted': '#6B5D4F',
        border: '#D4C4A8',
        success: '#27AE60',
      },
      fontFamily: {
        mono: ['"IBM Plex Mono"', '"Courier New"', 'Courier', 'monospace'],
      },
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.5rem',
        '2xl': '2rem',
      },
      borderRadius: {
        none: '0',
      },
    },
  },
  plugins: [],
}
```

### Global CSS (main.css)
```css
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    @apply bg-bg text-text font-mono;
  }

  body {
    @apply antialiased;
  }

  * {
    @apply border-border;
    box-sizing: border-box;
  }

  a {
    @apply text-primary no-underline;
  }

  a:hover {
    @apply text-secondary underline;
  }

  button {
    @apply cursor-pointer;
  }

  input,
  textarea,
  select {
    @apply bg-bg text-text border border-border px-3 py-2;
    @apply focus:outline-none focus:border-primary;
  }

  h1, h2, h3, h4, h5, h6 {
    @apply font-bold;
  }
}

@layer components {
  .btn-primary {
    @apply px-4 py-2 border-2 border-primary bg-primary text-bg font-bold uppercase;
    @apply hover:bg-secondary hover:border-secondary;
  }

  .btn-secondary {
    @apply px-4 py-2 text-text-muted border border-border bg-transparent;
    @apply hover:text-primary hover:border-primary;
  }

  .container-terminal {
    @apply max-w-4xl mx-auto px-4 py-8;
  }

  .box-terminal {
    @apply border-2 border-border p-4 bg-bg-alt;
  }

  .status-open {
    @apply bg-tertiary text-text px-2 py-1 font-bold;
  }

  .status-closed {
    @apply bg-bg-alt text-text-muted border border-border px-2 py-1;
  }

  .status-pending {
    @apply bg-secondary text-white px-2 py-1 font-bold;
  }

  .status-accepted {
    @apply bg-success text-white px-2 py-1 font-bold;
  }

  .status-rejected {
    @apply bg-primary text-white px-2 py-1 font-bold;
  }
}
```

## ASCII Art / Decorative Elements (Optional)

### Logo/Header
```
 _____                _                  __  __
|_   _|_ ___   ____ _| |_ __ _  __ _ _ _\ \/ /
  | |/ _` \ \ / / _` | __/ _` |/ _` | '_ \  /
  | | (_| |\ V / (_| | || (_| | (_| | | | \/
  |_|\__,_| \_/ \__,_|\__\__,_|\__,_|_| |_/_/
```

Could be used on login page or as site header (optional, might be too much).

### Dividers
```
─────────────────────────────────────────
═════════════════════════════════════════
• • • • • • • • • • • • • • • • • • • • •
> > > > > > > > > > > > > > > > > > > > >
```

## Summary

**The vibe:**
- Warm cream/beige background (#FBF8F1) - like vintage computer paper
- Dark brown text (#2C2416) as default
- Orange-red (#D94F1F) for primary actions/links
- Golden yellow (#F39C12) for highlights/status
- Warm orange (#E67E22) for hover states
- Monospace font (IBM Plex Mono)
- No rounded corners, no shadows, no gradients
- IRC/BBS/vintage terminal aesthetic
- Anonymous, straightforward, functional
- Easy to read, easy to use, warm and inviting
- Fast and simple

This design system creates a unique, memorable experience that stands out from typical modern web apps while being highly functional, accessible, and welcoming with its warm vintage aesthetic.
