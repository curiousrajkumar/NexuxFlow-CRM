import { formatLeadService } from '../constants/services';

/**
 * Export leads array to a downloadable CSV file.
 */
export const exportLeadsToCsv = (rows) => {
  const headers = ['Name', 'Email', 'Phone', 'Company', 'Service', 'Source', 'Status', 'Next Follow-up', 'Notes'];
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const csvLines = [
    headers.join(','),
    ...rows.map((l) =>
      [
        l.name,
        l.email,
        l.phone,
        l.company,
        formatLeadService(l),
        l.source,
        l.status,
        l.nextFollowUpDate ? new Date(l.nextFollowUpDate).toLocaleDateString() : '',
        l.notes?.length || 0,
      ]
        .map(escape)
        .join(',')
    ),
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `crm-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

const splitCsvLine = (line) => {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
};

/**
 * Parse a CSV string into an array of lead objects for bulk import.
 */
export const parseLeadsCsv = (text) => {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const indexOf = (...names) => headers.findIndex((h) => names.includes(h));

  const idx = {
    name: indexOf('name', 'lead', 'full name'),
    email: indexOf('email', 'e-mail'),
    phone: indexOf('phone', 'mobile', 'contact'),
    company: indexOf('company', 'organization'),
    service: indexOf('service', 'service category', 'category'),
    source: indexOf('source'),
    status: indexOf('status'),
    nextFollowUpDate: indexOf('next follow-up', 'nextfollowupdate', 'follow-up'),
  };

  return lines.slice(1).map((line) => {
    const cols = splitCsvLine(line);
    const get = (i) => (i >= 0 && i < cols.length ? cols[i] : '');
    return {
      name: get(idx.name),
      email: get(idx.email),
      phone: get(idx.phone),
      company: get(idx.company),
      service: get(idx.service),
      source: get(idx.source),
      status: get(idx.status),
      nextFollowUpDate: get(idx.nextFollowUpDate),
    };
  });
};
