# Catalog roadmap

## Repository permissions

Let verified repository maintainers manage their listing. Consider letting the catalog owner configure which actions trusted contributors can take on each repository.

- Remove community reviews on their repository’s catalog page.
- Edit the catalog listing.
- Remove the page from the catalog. Decide whether removal should hide the listing or permanently delete it.

## GitHub sign-in

Shelf-owned GitHub and Discord sign-in is implemented in the preview branch. Register a separate app for each provider and configure the HTTPS callbacks before live testing. Both providers can use community reviews when enabled. Use verified GitHub repository access to determine who can manage a listing. Decide how account linking should affect review ownership and the one-review-per-person limit.

## Account-synced settings

Save Shelf preferences to the signed-in account so they follow the user across browsers and devices.
Keep browser-local preferences available for signed-out visitors.

- Start with appearance, catalog display, and navigation preferences.
- Let users choose the tab Shelf opens by default. Keep direct links opening their linked pages.
- Decide how to reconcile existing browser preferences with saved account settings on first sign-in.
- Keep browser-specific privacy controls, such as opting out of visit counting, local to the device.

## Installable GitHub App

Offer an optional GitHub App that maintainers can install on their repositories. Use webhook events to queue catalog updates shortly after releases, pushes, or repository changes. Keep scheduled refreshes for repositories without the app and to catch missed events.

### Webhook receiver in the preview branch

The receiver accepts signed default-branch pushes, published releases, and selected repository
metadata changes at `POST /hooks/github` under Shelf's configured path prefix. It coalesces changes
for repositories Shelf already lists and runs them through the existing refresh scheduler. Scheduled
refreshes continue for the whole catalog.

The endpoint is disabled until `SHELF_GITHUB_WEBHOOK_SECRET` is set. A GitHub App still needs to be
registered with a reachable HTTPS callback, the same webhook secret, and the relevant event
subscriptions. The preview remains private. See GitHub’s
[webhook event reference](https://docs.github.com/en/webhooks/webhook-events-and-payloads) and
[signature verification guide](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries).

Each accepted request is limited to 2 MiB. The scheduler respects the catalog pause, repository
postponements, and API budget. Account sign-in and maintainer authorization remain separate work.
