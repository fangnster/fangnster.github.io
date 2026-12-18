import {test} from 'node:test';
import assert from 'node:assert/strict';
import {notify,optionalIndexNow} from './indexnow.mjs';

const key='a'.repeat(48);
const urls=['https://fangnster.pages.dev/notes/'];
const ok=()=>new Response(key);
const skip=async()=>{};

test('delayed proof, temporary network failure, rate limit and service outage recover',async()=>{
  const pauses=[];
  let reads=0,posts=0;
  const load=async (url,opts)=>{
    if (!opts.method) {
      reads++;
      if (reads===1) return new Response('',{status:404});
      if (reads===2) return new Response('not propagated');
      return ok();
    }
    assert.equal(url,'https://api.indexnow.org/indexnow');
    assert.deepEqual(JSON.parse(opts.body).urlList,urls);
    posts++;
    if(posts===1) throw Error('network failure');
    if(posts===2) return new Response('',{status:429,headers:{'Retry-After':'15'}});
    if(posts===3) return new Response('',{status:503});
    return new Response('',{status:202});
  };
  const messages=[];
  await notify(urls,key,load,async delay=>pauses.push(delay),message=>messages.push(message));
  assert.deepEqual(messages,['IndexNow HTTP 202 for 1 URLs']);
  assert.deepEqual(pauses,[5000,10000,5000,15000,20000]);
  assert.equal(posts,4);
});

for (const stage of ['verification','submission']) {
  test('persistent '+stage+' failure warns once without failing the release',async()=>{
    let attempts=0;
    const warnings=[];
    const load=async (url,opts)=>{
      if(stage==='submission' && !opts.method)return ok();
      attempts++;
      if(stage==='verification')throw Error('timeout '+key);
      return new Response('',{status:503});
    };
    await optionalIndexNow('notify',key,k=>notify(urls,k,load,skip),(...args)=>warnings.push(args));
    assert.equal(attempts,6);
    assert.equal(warnings.length,1);
    assert(warnings[0][1] && warnings[0][0].includes(stage));
    assert(!warnings[0][0].includes(key));
  });
}
test('no key, failed revision lookup and empty change list leave publishing intact',async()=>{
  const warnings=[];
  const log=s=>warnings.push(s);
  let calls=0;
  await optionalIndexNow('prepare','',async()=>calls++,log);
  await optionalIndexNow('prepare',key,async()=>{throw Error('unavailable '+key);},log);
  await notify([],key,async()=>calls++,skip);
  assert.equal(calls,0);
  assert.equal(warnings.length,2);
  assert(!warnings.join().includes(key));
});
test('only submit canonical URLs and stop on a permanent input error',async()=>{
  let posts=0;
  const load=async(url,opts)=>{
    if(!opts.method)return ok();
    posts++;
    return new Response('',{status:422});
  };
  await assert.rejects(notify(['https://elsewhere.example/'],key,load,skip),/Invalid URL/);
  await assert.rejects(notify(urls,key,load,skip),/422/);
  assert.equal(posts,1);
});
