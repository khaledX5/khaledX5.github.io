/** Public facts about the site owner, shared by every section that shows them. */
export const PROFILE = {
  name: 'Khaled Karam',
  role: 'Senior backend engineer',
  siteUrl: 'https://khaledx5.github.io/',
  cvPath: '/Khaled-Karam-CV.pdf',
  stack: ['Java', 'Spring Boot', 'Kafka', 'MongoDB', 'TypeScript'],
  email: 'khaledkaram113@gmail.com',
  /** Shown as written; `tel` is what the dialler gets. */
  phone: { display: '+20 120 607 8520', tel: '+201206078520' },
  location: 'Cairo, Egypt',
  links: [
    { label: 'GitHub', href: 'https://github.com/khaledX5' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/khaledkaram0' },
    { label: 'YouTube', href: 'https://www.youtube.com/@codentaforlearn' },
  ],
} as const
