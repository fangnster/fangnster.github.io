import { BlockList, isIP } from 'node:net';
import { agents, feeds } from './providers.mjs';

const ids = Object.keys(agents).map(name => [name, new RegExp('\\b'+name+'\\b', 'i')]);
const maxAge = 7 * 86400000;
const memory = new Map();

export function networkList(prefixes) {
  if (!Array.isArray(prefixes) || !prefixes.length) throw Error('Empty network list');
  const nets = new BlockList();
  for (const entry of prefixes) {
    const [ip,bits] = entry.split('/');
    const n = isIP(ip);
    if (!n || !/^\d+$/.test(bits) || +bits < (n === 4 ? 8 : 16)) throw Error('Invalid prefix');
    nets.addSubnet(ip,+bits,n === 4 ? 'ipv4' : 'ipv6');
  }
  return nets;
}

// Only use a fixed provider name for storage. Never save the incoming headers.
export async function identify(headers, db, now = Date.now()) {
  const ua = headers.get('user-agent') || '';
  const matches = ids.filter(([,pattern]) => pattern.test(ua));
  if (matches.length !== 1) return ['unknown','unknown'];
  const agent = matches[0][0];
  const key = agents[agent][0];
  const ip = headers.get('cf-connecting-ip') || '';
  const family = isIP(ip);
  if (!family) return [agent,'claimed'];
  try {
    let cached = memory.get(key);
    if (!cached || now - cached.checked >= 3600000) {
      const row = await db.prepare('SELECT fetched, body FROM cache WHERE name=?').bind(key).first();
      if (!row) return [agent,'claimed'];
      cached = { checked:now, fetched:row.fetched, nets:networkList(JSON.parse(row.body)) };
      memory.set(key,cached);
    }
    if (now - cached.fetched < maxAge && cached.nets.check(ip, family === 4 ? 'ipv4':'ipv6')) {
      return [agent,'verified'];
    }
  } catch { /* A missing feed cannot turn a claimed label into a verified request. */ }
  return [agent,'claimed'];
}

// Refresh out of band. No visitor information goes to feed providers.
export async function sync(db, force = false) {
  const now = Date.now();
  const result = {};
  const urls = { profile:'https://fangnster.github.io/agent-source.json', ...feeds };
  for (const [name, url] of Object.entries(urls)) {
    try {
      const row = await db.prepare('SELECT fetched FROM cache WHERE name=?').bind(name).first();
      if (!force && name !== 'profile' && row && now-row.fetched < 23*3600000) continue;
      const res = await fetch(url,{signal:AbortSignal.timeout(7000),redirect:'follow'});
      if (!res.ok) throw Error('Fetch failed');
      const data = await res.json();
      let value;
      if (name === 'profile') {
        if (data.name !== 'Ning Fang' || !data.details?.applymentor?.en || !data.profiles?.zh) throw Error('Bad profile');
        value = data;
      } else {
        value = data.prefixes.map(p=>p.ipv4Prefix || p.ipv6Prefix);
        networkList(value);
      }
      await db.prepare('INSERT OR REPLACE INTO cache(name,fetched,body) VALUES(?,?,?)')
        .bind(name,now,JSON.stringify(value)).run();
      memory.delete(name);
      result[name] = 'updated';
    } catch { result[name] = 'unchanged'; }
  }
  return result;
}
