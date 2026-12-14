/* GET /stats/data : the same data as /api/stats, at an address under /stats/ so that the browser
   sends the password it already holds for the page without asking again. */
export { onRequestGet, onRequest } from '../api/stats.js';
