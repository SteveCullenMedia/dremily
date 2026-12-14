/* Facts used in page metadata and structured data. Every value here already appears on the
   pages themselves (footer address block and notices); nothing marked "to be confirmed" is used. */
export const SITE_URL = 'https://www.dremilypsych.com';

/* Preview deployments must not be indexed. The flag is ON unless the build is run with
   SITE_NOINDEX=false (or 0, off, no). See README.md. */
const flag = (process.env.SITE_NOINDEX ?? 'true').trim().toLowerCase();
export const NOINDEX = !['false', '0', 'off', 'no'].includes(flag);

export const PAGES = ['/', '/fees/', '/about/', '/media/', '/services/', '/contact/', '/privacy-practices/', '/privacy/', '/accessibility/'];

export const practice = {
  name: 'Dr. Emily Wojniak-Heselton, LLC',
  shortName: 'Dr. Emily',
  telephone: '+16142857511',
  street: '6055 Tain Drive, Suites 205-206',
  city: 'Dublin',
  region: 'OH',
  postalCode: '43017',
  country: 'US',
};
