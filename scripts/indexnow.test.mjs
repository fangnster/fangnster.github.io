import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {notify,optionalIndexNow,reconcile,weeklyCheck} from './indexnow.mjs';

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
test('no key, failed preparation and empty change list leave publishing intact',async()=>{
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

const home='https://fangnster.pages.dev/';
const a='1'.repeat(64), b='2'.repeat(64), c='3'.repeat(64);
const baseline={[home]:a,[urls[0]]:a};

function live(pages, fault='') {
  const data=JSON.stringify(pages);
  const files={'/':a,'/notes/':a,'/content-revisions.json':createHash('sha256').update(data).digest('hex')};
  if(fault==='missing') delete files['/notes/'];
  return async (url,opts)=>{
    assert.equal(opts.headers.DNT,'1');
    assert.equal(new URL(url).searchParams.get('preview'),'1');
    assert.equal(opts.redirect,'error');
    if(url.startsWith('https://fangnster.github.io/') && fault==='mirror')return new Response('{}');
    if(url.includes('release.json')) return Response.json(files);
    return new Response(fault==='stale' ? data+' ' : data);
  };
}

test('Friday retries a missed page without publishing, then stays quiet',async()=>{
  let accepted=baseline, saves=0;
  const current={...baseline,[urls[0]]:b};
  const calls=[];
  const opts={load:live(current),restore:()=>accepted,log:skip,
    submit:list=>{ calls.push(list); if(calls.length===1)throw Error('retry exhausted'); },
    save:json=>{accepted=JSON.parse(json);saves++;}};
  await assert.rejects(weeklyCheck(key,opts),/retry exhausted/);
  assert.equal(saves,0);
  await weeklyCheck(key,opts);
  await weeklyCheck(key,opts);
  assert.deepEqual(calls,[urls,urls]);
  assert.deepEqual(accepted,current);
  assert.equal(saves,2);
});

test('Friday never posts if sites differ, revisions are stale or history is unavailable',async()=>{
  for(const fault of ['mirror','stale','missing','unreadable','absent']) {
    let writes=0;
    const restore=()=>{
      if(fault==='unreadable') throw Error('transient API error');
      return fault==='absent'?{}:{...baseline,[urls[0]]:b};
    };
    await assert.rejects(weeklyCheck(key,{load:live(baseline,fault),restore,
      submit:()=>writes++,save:()=>writes++,log:skip}));
    assert.equal(writes,0);
  }
});
for (const code of [200,202]) {
  test('six failed attempts carry forward until HTTP '+code+', then no duplicate POST',async()=>{
    let accepted=baseline;
    const calls=[],warnings=[];
    const release=async (pages,status)=>optionalIndexNow('notify',key,k=>reconcile(
      JSON.stringify(pages),()=>accepted,
      pending=>notify(pending,k,async(url,opts)=>{
        if(!opts.method) return ok();
        calls.push(JSON.parse(opts.body).urlList);
        return new Response('',{status});
      },skip,skip),snapshot=>{accepted=JSON.parse(snapshot);},skip
    ),msg=>warnings.push(msg));
    const missed={...baseline,[urls[0]]:b};
    await release(missed,503);
    assert.equal(warnings.length,1);
    assert.equal(accepted,baseline);
    assert.deepEqual(calls,Array(6).fill(urls));
    // Retry the unchanged failed page alone or alongside a newly changed page.
    const next=code===200 ? missed : {...missed,[home]:c};
    await release(next,code);
    assert.deepEqual(calls[6],code===200 ? urls : [home,...urls]);
    assert.deepEqual(accepted,next);
    await release(next,code);
    assert.equal(calls.length,7);
    assert.equal(warnings.length,1);
  });
}

test('missing or unreadable history replays the current sitemap only',async()=>{
  for(const restore of [()=>({}),()=>{throw Error('expired');}]) {
    const calls=[];
    await reconcile(JSON.stringify(baseline),restore,list=>calls.push(list),skip,skip);
    assert.deepEqual(calls,[[home,...urls]]);
  }
});

test('a failure to save cannot hide outstanding changes or fail deployment',async()=>{
  const calls=[], warnings=[];
  const next=JSON.stringify({...baseline,[home]:c});
  for(const save of [()=>{throw Error('write failed');},skip]) {
    await optionalIndexNow('notify',key,()=>reconcile(next,()=>baseline,
      list=>calls.push(list),save,skip),msg=>warnings.push(msg));
  }
  assert.deepEqual(calls,[[home],[home]]);
  assert.equal(warnings.length,1);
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
