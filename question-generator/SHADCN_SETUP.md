# ShadCN UI Component Installation Instructions

## Required Components for Pattern Display

Run these commands in the `question-generator` directory:

```bash
# Install ShadCN UI CLI (if not already installed)
npx shadcn-ui@latest init

# Install required components
npx shadcn-ui@latest add card
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add tabs
npx shadcn-ui@latest add accordion
npx shadcn-ui@latest add separator
npx shadcn-ui@latest add scroll-area
npx shadcn-ui@latest add button
```

## Configuration

Make sure your `tailwind.config.ts` includes ShadCN's required configuration.

## Component Locations

After installation, components will be in:
- `src/components/ui/card.tsx`
- `src/components/ui/badge.tsx`
- `src/components/ui/tabs.tsx`
- `src/components/ui/accordion.tsx`
- `src/components/ui/separator.tsx`
- `src/components/ui/scroll-area.tsx`
- `src/components/ui/button.tsx`

## Next Steps

Once installed, the pattern components in `src/components/pattern/` will work seamlessly.
