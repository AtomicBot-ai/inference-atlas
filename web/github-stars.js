function hasNewerGitHubStars(observation, previousDate) {
  if (!Number.isSafeInteger(observation?.stars) || observation.stars < 0) return false;
  if (!/^https:\/\/api\.github\.com\/(?:repositories\/\d+|repos\/[\w.-]+\/[\w.-]+)$/.test(observation.source)) return false;
  const observed = Date.parse(observation.stars_as_of);
  const previous = Date.parse(previousDate);
  return Number.isFinite(observed) && (!Number.isFinite(previous) || observed > previous);
}
