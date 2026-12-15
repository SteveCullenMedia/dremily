/* Seasonal header themes: the one place to edit.
   The plain-language guide is notes/seasons.md. After any change here run `npm run seasons:list`
   to see the dates it gives, then build and deploy as usual. The build checks this file and
   stops with a plain message if something is wrong (a date that does not exist, two themes
   on the same day, a name it does not know).

   Keep this file plain: no imports, nothing but the two values below. */

/* ---- THE MASTER SWITCH ---------------------------------------------------------------------
   true   the themes show, each on its own dates
   false  no theme ever shows, and nothing seasonal is built into the site at all
   (A build run with SITE_SEASONS=off is the same as false, without editing this file.) */
export const enabled = true;

/* ---- THE DATES -----------------------------------------------------------------------------
   One line per theme. The date is the date in Ohio (Eastern time), and both ends are included.

   A fixed range, the same every year, written month-day:
       from: '12-04', to: '12-26'            December 4 to December 26
       from: '12-28', to: '01-02'            may run over New Year

   A range that follows a holiday which moves:
       holiday: 'easter', daysBefore: 7, daysAfter: 0      the 7 days before Easter Sunday, and Easter Sunday
     The holidays it knows: 'easter' (Easter Sunday), 'memorial-day' (last Monday of May),
     'labor-day' (first Monday of September), 'thanksgiving' (fourth Thursday of November).

   A range that starts on a fixed day and stops just before a holiday's week:
       from: '08-10', endsBefore: 'labor-day-week'
     The holiday's "week" is the 7 days before it, so this one ends 8 days before Labor Day,
     the day before the Labor Day theme begins.

   No two themes may claim the same day. `dataSeason` is the theme's own name inside the site
   (it matches the files in src/seasons/): leave it as it is. */
export const themes = [
  { name: "New Year's Day",    dataSeason: 'newyear',      from: '12-28', to: '01-02' },
  { name: "Valentine's Day",   dataSeason: 'valentine',    from: '02-07', to: '02-14' },
  { name: "St. Patrick's Day", dataSeason: 'stpatrick',    from: '03-10', to: '03-17' },
  { name: 'Easter',            dataSeason: 'easter',       holiday: 'easter', daysBefore: 7, daysAfter: 0 },
  { name: 'Memorial Day',      dataSeason: 'memorial',     holiday: 'memorial-day', daysBefore: 7, daysAfter: 0 },
  { name: 'Fourth of July',    dataSeason: 'july4',        from: '06-27', to: '07-05' },
  { name: 'Back to school',    dataSeason: 'school',       from: '08-10', endsBefore: 'labor-day-week' },
  { name: 'Labor Day',         dataSeason: 'labor',        holiday: 'labor-day', daysBefore: 7, daysAfter: 0 },
  /* countDays: the moon in this theme grows a little each night, so the page is also told which night it is */
  { name: 'Halloween',         dataSeason: 'halloween',    from: '10-24', to: '10-31', countDays: true },
  { name: 'Thanksgiving',      dataSeason: 'thanksgiving', holiday: 'thanksgiving', daysBefore: 7, daysAfter: 0 },
  { name: 'Christmas',         dataSeason: 'christmas',    from: '12-04', to: '12-26' },
];
