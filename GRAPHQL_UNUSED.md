# GitHub GraphQL: what the catalog doesn't use yet

The catalog queries `Repository` in `discord_libraries/catalog.py` (`GRAPHQL_DETAILS`, `GRAPHQL_PULSE`
and the query in `graphql_repository`). The fields below exist on `Repository` but nothing asks for them.
Checked against GitHub's schema on 2026-12-03.

## Worth considering

| Field | What it would give the catalog |
| --- | --- |
| `fundingLinks` | Parsed sponsor links (platform + URL). Today `.github/FUNDING.yml` is read as raw text. |
| `hasSponsorshipsEnabled` | Whether the repository shows a Sponsor button. |
| `codeOfConduct`, `contributingGuidelines`, `isSecurityPolicyEnabled`, `securityPolicyUrl` | Community-health signals for `health.py`. |
| `hasDiscussionsEnabled`, `discussions(first:)`, `pinnedDiscussions` | A support channel besides Discord; recent discussion activity. |
| `pinnedIssues` | Announcements or roadmap issues the maintainers pinned. |
| `milestones(first:)` | Upcoming release plans with due dates and progress. |
| `languages(first:)` | Language breakdown with byte counts; today only `primaryLanguage` is kept. |
| `forks(first:, orderBy: STARGAZERS)` | Top and newest forks in the same query; `repository_forks` uses REST today. |
| `releases(first:)` with `description`/`name` | Release notes text; today only dates and draft/prerelease flags are kept. |
| `archivedAt` | When a library was archived, not just that it is. |
| `isTemplate`, `templateRepository`, `isMirror`, `mirrorUrl`, `isEmpty`, `isDisabled`, `isLocked` | Filters for repositories discovery shouldn't list. |
| `hasWikiEnabled` | A docs source when there is no docs site. |
| `watchers { totalCount }` | Watcher count next to stars and forks. |
| `dependencyGraphManifests` | Dependencies straight from GitHub's dependency graph instead of parsing manifests (preview API, slow). |
| `submodules` | Vendored dependencies. |
| `descriptionHTML`, `shortDescriptionHTML` | Description with emoji shortcodes rendered. |
| `codeowners` | Parsed `CODEOWNERS` errors only; the raw file is already read through `object(...)`. |

## REST calls GraphQL could replace

- `/repos/{repo}/contents` (root listing): the `root` tree in `GRAPHQL_DETAILS` already has the same entries.
- `/repos/{repo}/branches`: `refs(refPrefix: "refs/heads/")`.
- `/repos/{repo}/tags`: `tags`/`tagLog` already fetch tag refs.
- `/repos/{repo}/forks`: `forks(...)` (see above).
- `/repos/{repo}/stargazers/history` has no GraphQL equivalent (`stargazers` comes back empty).

## Not useful for the catalog

Merge and repository settings (`allowUpdateBranch`, `autoMergeAllowed`, `deleteBranchOnMerge`,
`mergeCommitAllowed`, `mergeCommitMessage`, `mergeCommitTitle`, `rebaseMergeAllowed`, `squashMergeAllowed`,
`squashMergeCommitMessage`, `squashMergeCommitTitle`, `webCommitSignoffRequired`, `forkingAllowed`,
`hasProjectsEnabled`, `hasPullRequestsEnabled`, `hasVulnerabilityAlertsEnabled`, `isBlankIssuesEnabled`,
`issueCreationPolicy`, `pullRequestCreationPolicy`, `pullRequestCreationCapConfig`, `interactionAbility`,
`visibility`, `diskUsage`, `sshUrl`, `resourcePath`, `isInOrganization`, `isUserConfigurationRepository`,
`fullDatabaseId`, `lockReason`), admin-only data (`branchProtectionRules`, `rulesets`, `ruleset`,
`collaborators`, `deployKeys`, `vulnerabilityAlerts`, `vulnerabilityAlert`, `repositoryCustomPropertyValue(s)`,
`repositoryCopilotCodeReviewSettings`, `planFeatures`, `tempCloneToken`), every `viewer*` field, single-item
lookups (`issue`, `pullRequest`, `issueOrPullRequest`, `discussion`, `discussionCategory`, `milestone`,
`environment`, `label`, `ref`, `release`, `issueType`, `projectV2`, `mergeQueue`), and the rest of the
project, deployment and issue-metadata connections (`projectsV2`, `recentProjects`, `projectsUrl`,
`projectsResourcePath`, `deployments`, `environments`, `pinnedEnvironments`, `issueTemplates`,
`pullRequestTemplates`, `contactLinks`, `issueTypes`, `issueFields`, `pinnedIssueFields`, `planningStatuses`,
`labels`, `discussionCategories`, `assignableUsers`, `mentionableUsers`, `suggestedActors`, `commitComments`,
`packages`).
