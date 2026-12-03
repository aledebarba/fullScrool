# Contributing to fullScrool

Thank you for your interest in contributing! Here are some guidelines to help you get started.

## Development Setup

```bash
# Clone the repository
git clone https://github.com/aledebarba/fullScrool.git
cd fullScrool

# Install dependencies
pnpm install

# Build the package
pnpm run build

# Run development mode (watch)
pnpm run dev
```

## Project Structure

```
fullScrool/
├── src/
│   ├── index.ts              # Main exports
│   ├── types.ts              # TypeScript types
│   ├── useFullScreenScroll.ts # Main hook with scroll logic
│   ├── FullScreenScroll.tsx  # Main component
│   ├── Section.tsx           # Section component
│   ├── Link.tsx              # Navigation link
│   └── HorizontalScroll.tsx  # Horizontal scroll component
├── dist/                     # Built output (generated)
├── examples/                 # Example projects
├── package.json
├── tsconfig.json
├── tsup.config.ts
└── README.md
```

## Making Changes

1. **Create a branch** for your feature/fix
2. **Write tests** if applicable
3. **Run typecheck**: `pnpm run typecheck`
4. **Run lint**: `pnpm run lint`
5. **Build**: `pnpm run build`
6. **Test in examples**: `cd examples/basic && pnpm install && pnpm run dev`

## Coding Standards

- Use TypeScript with strict mode
- Follow React best practices (hooks, memo, etc.)
- Use GSAP for animations
- Maintain accessibility (ARIA, keyboard nav)
- Support `prefers-reduced-motion`

## Pull Request Process

1. Update documentation if needed
2. Add changelog entry
3. Ensure all checks pass
4. Request review

## Release Process

```bash
# Update version
pnpm version patch|minor|major

# Build
pnpm run build

# Create tag
git tag v1.0.0
git push origin v1.0.0
```

## Reporting Issues

- Use GitHub Issues
- Include reproduction steps
- Specify browser/OS
- Include code snippets

## Code of Conduct

Be respectful, inclusive, and constructive in all interactions.