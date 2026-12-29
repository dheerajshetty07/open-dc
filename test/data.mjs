// Reads the finished data in public/data the way the browser does.
import fs from 'node:fs';
import { gunzip, parseDCB } from '../src/core/dcb.js';
export const DATA = new URL('../public/data/', import.meta.url);
export const readJSON = f => JSON.parse(fs.readFileSync(new URL(f, DATA)));
export const readData = async f => { const b = fs.readFileSync(new URL(f, DATA)); return parseDCB(await gunzip(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); };
