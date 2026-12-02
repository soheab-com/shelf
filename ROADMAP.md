# Catalog roadmap

## Repository permissions

Let verified repository maintainers manage their listing. Consider letting the catalog owner configure which actions trusted contributors can take on each repository.

- Remove community reviews on their repository’s catalog page.
- Edit the catalog listing.
- Remove the page from the catalog. Decide whether removal should hide the listing or permanently delete it.

## GitHub sign-in

Let users sign in with GitHub to post reviews and vote. Use verified GitHub repository access to determine who can manage a listing. Decide how linking a GitHub account with an existing Discord account should affect review ownership and the one-review-per-person limit.

## Installable GitHub App

Offer an optional GitHub App that maintainers can install on their repositories. Use webhook events to queue catalog updates shortly after releases, pushes, or repository changes. Keep scheduled refreshes for repositories without the app and to catch missed events.
