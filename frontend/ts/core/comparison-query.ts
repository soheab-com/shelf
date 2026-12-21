/** The part after `?` for comparing these repositories. Slashes and commas stay readable. */
export function comparisonQuery(repositories: string[]): string {
  return repositories.length
    ? 'repos=' + repositories.map(repo => encodeURIComponent(repo).replaceAll('%2F', '/')).join(',')
    : '';
}
