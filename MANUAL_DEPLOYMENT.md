# Manual Deployment Commands

Use these one-liners from the repo root to deploy the app manually.

## Deploy Functions
```bash
yarn workspace functions build && XDG_CONFIG_HOME="$PWD/.config" firebase deploy --only functions
```

## Deploy Hosting
```bash
yarn workspace client build && XDG_CONFIG_HOME="$PWD/.config" firebase deploy --only hosting
```

These commands:
- Build the workspace (functions/client) and then immediately deploy.
- Use `XDG_CONFIG_HOME="$PWD/.config"` to pick up the CLI auth/config stored locally.

Tip: If you prefer separate steps, run the build and deploy as two commands (build first, then deploy). Avoid putting unrelated flags on the same line so tools don’t misread options.
