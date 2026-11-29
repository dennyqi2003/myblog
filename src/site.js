export const site = {
  title: "DennyQi's Blog",
  subtitle: 'Intelligence is Compression',
  author: 'DennyQi',
  /** Name under the avatar in the sidebar overview. */
  displayName: 'Xingzhi',
  /** Where the avatar and name in the sidebar overview link to. */
  homepage: 'https://dennyqi.com/',
  avatar: '/avatar.jpg',
  description: 'A personal notebook — algorithms, logic, physics, music and readings.',
  perPage: 10,
  /** Show the corner switches for the classic (NexT) skin and its background
   *  picture. Off: every reader gets the minimal skin and only the day/night
   *  switch is offered. The code behind both stays in place. Keep in step with
   *  SKIN_SWITCH in index.html. */
  skinSwitch: false,
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** 2024-11-08 -> "November 8, 2024" — fixed locale so SSR and the client agree. */
export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}

export function formatMonthDay(iso) {
  const [, m, d] = iso.split('-').map(Number)
  return `${MONTHS[m - 1].slice(0, 3)} ${d}`
}

/** The meta line under a title: when it was posted and, if [^Modified] is
 *  set to a different day, when it was last changed. */
export function postMeta(post) {
  const posted = `Posted ${formatDate(post.date)}`
  return post.modified && post.modified !== post.date
    ? `${posted} · Modified ${formatDate(post.modified)}`
    : posted
}
