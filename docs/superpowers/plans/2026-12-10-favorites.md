# Shelf favorites

Let people save repositories to a personal Favorites tab on Shelf using their existing soheab.com Discord sign-in.

## What users see

- [x] Add a **Favorites** tab to Shelf’s main navigation at `/favorites`. Show a **Sign in with Discord** button when signed out. After sign-in on soheab.com, return to Favorites.
- [x] Let signed-in users add or remove any listed library, add-on, or fork from catalog cards and repository pages. If someone tries to save a repository while signed out, return them to that repository after sign-in.
- [x] Reuse the catalog cards in Favorites, show the most recently saved repositories first, and let users remove a favorite from the list. When the list is empty, link back to the catalog.

## Implementation and checks

- [x] Reuse Shelf’s existing soheab.com OAuth redirect and verified session lookup. Update the gateway to forward the session for Favorites reads and writes and use the existing Shelf origin check on writes.
- [x] Store favorites using the Discord user ID and the catalog’s stable GitHub repository ID, with one entry per account and repository. Keep the table in writable user data outside the published catalog snapshot and make personalized responses private and non-cacheable.
- [x] Verify add and remove across the catalog, repository page, and Favorites tab. Check that repeated saves produce one entry, a renamed repository stays saved, two accounts see separate lists, and favorites survive sign-out and appear on another device after sign-in.
