export const IT_SERVICES = [
  'Web Development',
  'E-Commerce',
  'Mobile App Development',
  'UI/UX Design',
  'Cloud & DevOps',
  'Digital Marketing',
  'SEO',
  'Social Media',
  'CRM / Software',
  'IT Consulting',
  'Others',
];

export const formatLeadService = (lead) => {
  if (lead.service === 'Others' && lead.customService?.trim()) {
    return `Others: ${lead.customService.trim()}`;
  }
  return lead.service || 'Web Development';
};
