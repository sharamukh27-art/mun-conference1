const COLUMNS = ['id', 'name', 'email', 'phone', 'city', 'college', 'course', 'year', 'experience', 'committee1', 'country', 'linkedin', 'requirements', 'status', 'createdAt']

/** People type these values, so stop a spreadsheet from running any of them as a formula. */
const cell = (value) => {
  const text = String(value ?? '')
  const safe = /^[=+\-@\t\r]/.test(text) && !/^\+[\d ()-]+$/.test(text) ? `'${text}` : text
  return `"${safe.replace(/"/g, '""')}"`
}

export const toCsv = (rows) =>
  [COLUMNS.join(','), ...rows.map((row) => COLUMNS.map((key) => cell(row[key])).join(','))].join('\r\n')
