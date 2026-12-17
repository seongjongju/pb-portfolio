export const caseComparisons = [
  { label: 'Login', before: 'login', after: 'login' },
  { label: 'Register', before: 'register', after: 'register' },
  { label: 'Notice', before: 'notice', after: 'notice-list' },
  { label: 'Form Fields', before: 'fields', after: 'fields' },
] as const

export const noticeLayouts = [
  { label: '목록형', after: 'notice-list' },
  { label: '표형', after: 'notice-table' },
] as const
