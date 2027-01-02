/**
 * Server-side data for the public pages.
 *
 * The root layout calls this so the first HTML response already contains the
 * profile, experience and projects (good for search engines, link previews and
 * first paint). Every failure returns null fields: the client components then
 * fall back to fetching through dataCache, exactly as before.
 */

const PROFILE_DEFAULTS = {
  aboutHeading1: 'I solve problems,',
  aboutHeading2: 'they call it coding.',
};

const toPlain = (doc) => JSON.parse(JSON.stringify(doc));

async function fromDatabase() {
  const { default: dbConnect } = await import('./mongodb');
  const [{ default: Profile }, { default: Experience }, { default: Project }] = await Promise.all([
    import('@/models/Profile'),
    import('@/models/Experience'),
    import('@/models/Project'),
  ]);
  await dbConnect();
  const [profile, experiences, projects] = await Promise.all([
    Profile.findOne({}).lean(),
    Experience.find({}).sort({ order: 1, createdAt: -1 }).lean(),
    Project.find({}).sort({ order: 1, createdAt: -1 }).lean(),
  ]);
  return {
    profile: profile ? { ...toPlain(profile), ...fill(profile) } : null,
    experiences: toPlain(experiences),
    projects: toPlain(projects),
  };
}

// Local preview only: read the same JSON the live site serves
async function fromPreviewOrigin(origin) {
  const get = async (path) => {
    const res = await fetch(`${origin}/api/${path}`, { next: { revalidate: 60 } });
    const json = await res.json();
    return json.success ? json.data : null;
  };
  const [profile, experiences, projects] = await Promise.all([
    get('admin/profile'), get('admin/experiences'), get('admin/projects'),
  ]);
  return { profile, experiences, projects };
}

function fill(profile) {
  const out = {};
  for (const [k, v] of Object.entries(PROFILE_DEFAULTS)) if (!profile[k]) out[k] = v;
  return out;
}

const lastSegment = (url) => {
  if (!url) return null;
  try {
    const parts = new URL(url).pathname.split('/').filter(Boolean);
    return parts[parts.length - 1] || null;
  } catch {
    return null;
  }
};

const withTimeout = (ms) => AbortSignal.timeout(ms);

// Contest history is trimmed to what the chart draws: time, rating, change,
// place and the contest's name
const MAX_CONTESTS = 60;

async function codeforcesStats(handle) {
  if (!handle) return null;
  const get = (path) =>
    fetch(`https://codeforces.com/api/${path}`, { next: { revalidate: 21600 }, signal: withTimeout(4000) })
      .then((res) => res.json());
  const [info, rating] = await Promise.allSettled([
    get(`user.info?handles=${encodeURIComponent(handle)}`),
    get(`user.rating?handle=${encodeURIComponent(handle)}`),
  ]);
  const user = info.status === 'fulfilled' ? info.value?.result?.[0] : null;
  if (!user?.rating) return null;
  const contests = rating.status === 'fulfilled' && Array.isArray(rating.value?.result) ? rating.value.result : [];
  const history = contests.slice(-MAX_CONTESTS).map((c) => ({
    t: c.ratingUpdateTimeSeconds,
    r: c.newRating,
    d: c.newRating - c.oldRating,
    rank: c.rank,
    name: c.contestName,
  }));
  return { rating: user.rating, maxRating: user.maxRating, rank: user.rank, history };
}

async function leetcodeStats(username) {
  if (!username) return null;
  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
    body: JSON.stringify({
      query: `query($u: String!) {
        userContestRanking(username: $u) { rating topPercentage }
        userContestRankingHistory(username: $u) { attended rating ranking contest { title startTime } }
        matchedUser(username: $u) { submitStatsGlobal { acSubmissionNum { difficulty count } } }
        allQuestionsCount { difficulty count }
      }`,
      variables: { u: username },
    }),
    next: { revalidate: 21600 },
    signal: withTimeout(4000),
  });
  const json = await res.json();
  const ranking = json?.data?.userContestRanking;
  const accepted = json?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum || [];
  const solved = accepted.find((s) => s.difficulty === 'All')?.count;
  if (!ranking?.rating && !solved) return null;

  // LeetCode starts everyone at 1500, so the first change is measured from there
  let previous = 1500;
  const history = (json?.data?.userContestRankingHistory || [])
    .filter((c) => c.attended && c.contest)
    .map((c) => {
      const r = Math.round(c.rating);
      const entry = { t: c.contest.startTime, r, d: r - previous, rank: c.ranking, name: c.contest.title };
      previous = r;
      return entry;
    })
    .slice(-MAX_CONTESTS);

  const totals = json?.data?.allQuestionsCount || [];
  const difficulty = ['Easy', 'Medium', 'Hard']
    .map((label) => ({
      label,
      solved: accepted.find((s) => s.difficulty === label)?.count ?? 0,
      total: totals.find((s) => s.difficulty === label)?.count ?? 0,
    }))
    .filter((d) => d.total > 0);

  return {
    rating: ranking?.rating ? Math.round(ranking.rating) : null,
    topPercentage: ranking?.topPercentage ?? null,
    solved: solved ?? null,
    history,
    difficulty,
  };
}

export async function getServerPortfolioData() {
  let data = { profile: null, experiences: null, projects: null };
  try {
    if (process.env.PREVIEW_API_ORIGIN) data = await fromPreviewOrigin(process.env.PREVIEW_API_ORIGIN);
    else if (process.env.MONGODB_URI) data = await fromDatabase();
  } catch (err) {
    console.error('Server data unavailable, falling back to client fetch:', err?.message);
  }

  let stats = null;
  if (data.profile) {
    const [cf, lc] = await Promise.allSettled([
      codeforcesStats(lastSegment(data.profile.codeforces)),
      leetcodeStats(lastSegment(data.profile.leetcode)),
    ]);
    stats = {
      codeforces: cf.status === 'fulfilled' ? cf.value : null,
      leetcode: lc.status === 'fulfilled' ? lc.value : null,
    };
  }

  return { ...data, stats };
}
