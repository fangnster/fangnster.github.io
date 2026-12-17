// Rebuild a self-contained Pages snapshot, including the already-public IndexNow proof.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { revisions } from './indexnow.mjs';
const fetchText = path => execFileSync('curl',['-fsS','--max-time','20','https://fangnster.github.io'+path],{encoding:'utf8'});
const manifest=JSON.parse(fetchText('/release.json'));
const path=Object.keys(manifest).find(p=>/^\/[a-f0-9]{32,128}\.txt$/.test(p));
if (path) {
  const text=fetchText(path);
  if (createHash('sha256').update(text).digest('hex')!==manifest[path] || text.trim()!==path.slice(1,-4)) {
    throw Error('Invalid public verification file');
  }
  writeFileSync('dist'+path,text);
}
writeFileSync('dist/content-revisions.json',JSON.stringify(revisions()));
