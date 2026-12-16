import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { feeds } from './providers.mjs';

const data = { date: new Date().toISOString().slice(0,10) };
for (const [key,url] of Object.entries(feeds)) {
  const feed = JSON.parse(execFileSync('curl',['-fsSL','--max-time','16','--retry','1',url]));
  const prefixes = feed.prefixes.map(p => p.ipv4Prefix || p.ipv6Prefix);
  if (!prefixes.length || !prefixes.every(p=>p && /^[a-fA-F0-9:.]+\/\d+$/.test(p))) throw Error(key);
  console.log(key,prefixes.length);
  data[key]=prefixes;
}
writeFileSync(new URL('./ranges.json',import.meta.url),JSON.stringify(data,null,2)+'\n');

// Optional initial cache before the first hourly sync. Only public site data and published networks.
const profile = JSON.parse(readFileSync(new URL('../dist/agent-source.json',import.meta.url)));
delete data.date;
const sql = Object.entries({profile,...data}).map(([key,value]) =>
 "INSERT OR REPLACE INTO cache(name,fetched,body) VALUES('"+key+"',"+Date.now()+",'"+JSON.stringify(value).replaceAll("'","''")+"');");
writeFileSync(new URL('./seed.sql',import.meta.url),sql.join('\n')+'\n');
