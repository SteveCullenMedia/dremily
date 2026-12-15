/* Seasonal header themes: the files the build writes under /seasons/ and the address of the small
   script each page loads. Everything here comes from src/data/seasons.ts (the switch and the dates)
   and from this folder's <id>.css and <id>.html (each theme's stylesheet and its layer's markup).
   With the switch off there are no files and no script: the site is built exactly as it was
   before the themes existed. Guide: notes/seasons.md. */
import { createHash } from 'node:crypto';
import * as config from '../data/seasons';
import { compile, switchedOn, loaderSource, leanCss, layerSource } from './engine.mjs';

const styles = import.meta.glob<string>('./*.css', { query: '?raw', import: 'default', eager: true });
const layers = import.meta.glob<string>('./*.html', { query: '?raw', import: 'default', eager: true });
const idOf = (file: string) => file.replace(/^\.\/|\.(css|html)$/g, '');
const known = Object.keys(styles).map(idOf).filter((id) => layers[`./${id}.html`] !== undefined).sort();

/* The check runs on every build, switch on or off, so a mistake in the config is never silently ignored. */
const rules = compile(config, known);

export const SEASONS_ON = switchedOn(config);

const JS = 'text/javascript; charset=utf-8', CSS = 'text/css; charset=utf-8';
const stamp = (...parts: string[]) => createHash('sha256').update(parts.join('\0')).digest('hex').slice(0, 8);

/** Every file under /seasons/, by name. Each name carries a hash of the file's contents, so browsers may
    keep them for a year (public/_headers) and a changed file gets a new name. */
export const FILES: Record<string, { body: string; type: string }> = {};
/** The address of the script that picks today's theme, for the page <head>; empty when the switch is off. */
export let LOADER = '';

if (SEASONS_ON) {
  const stamps: Record<string, string> = {};
  for (const { id } of rules) {
    const css = leanCss(styles[`./${id}.css`], id), js = layerSource(layers[`./${id}.html`]);
    stamps[id] = stamp(css, js);
    FILES[`${id}.${stamps[id]}.css`] = { body: css, type: CSS };
    FILES[`${id}.${stamps[id]}.js`] = { body: js, type: JS };
  }
  const loader = loaderSource(rules, stamps);
  const name = `season.${stamp(loader)}.js`;
  FILES[name] = { body: loader, type: JS };
  LOADER = '/seasons/' + name;
}
