import test from 'node:test'
import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import fs from 'node:fs'
import ts from 'typescript'
import {loadClientModule} from './client-harness.mjs'
import {loadFunctions} from './source-harness.mjs'

const js=ts.transpileModule(fs.readFileSync('lib/http/bounded-json.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText
const {readBoundedJson,RequestBodyError}=await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)

const {publicAdEventUrl}=loadClientModule('lib/analytics/ad-pixel-privacy.ts')

function handler({ipAllowed=true,emailAllowed=true,unavailable=false,sent=true,reason='undeliverable',cookieJar={},catalog=async()=>null}={}) {
  const calls=[],tasks=[],meta=[],tiktok=[],siteEvents=[]
  const {POST}=loadFunctions('app/api/send-to-mac/route.ts',['POST','campaignTags'],{
    NextResponse:{json:Response.json},
    readBoundedJson,RequestBodyError,
    EMAIL:/^[^\s@]+@[^\s@]+\.[a-z]{2,24}$/i,
    checkIpLimit:()=>({limited:false}),clientIpFromRequest:()=> '192.0.2.1',
    getCatalogSupabaseOrigin:()=> 'https://example.test',
    process:{env:{CRON_SECRET:'offline-only'}},
    consumePublicQuota:async()=>{if(unavailable)throw Error('offline');return ipAllowed},
    consumePublicSubjectQuota:async(subject,operation,limit,window)=>{calls.push({subject,operation,limit,window});return emailAllowed},
    fetch:async(_url,options)=>{calls.push({send:true,deadline:Boolean(options.signal),body:JSON.parse(options.body)});return Response.json({sent,reason})},
    after:task=>{tasks.push(task)},trackSiteEvent:async event=>{siteEvents.push(event)},
    cookies:async()=>({get:name=>cookieJar[name]===undefined?undefined:{value:cookieJar[name]}}),
    TIKTOK_CLICK_ID_COOKIE:'ttclid',sendTikTokServerEvent:async input=>{tiktok.push(input)},publicAdEventUrl,
    META_CLICK_ID_COOKIE:'mw_fbc',META_LEAD_EVENT_ID:/^send_to_mac_[0-9a-f-]{36}$/,
    sendMetaServerEvent:async input=>{meta.push(input);return {ok:true}},
    WALLPAPER_PATH:/^\/wallpaper\/[a-z0-9-]+\/([a-z0-9-]+)$/i,
    getPublicWallpaperByDetailSlug:catalog,wallpaperDetailPath:w=>`/wallpaper/nature/${w.id}`,
    console:{error:()=>undefined},crypto,
  })
  const runAfter=async()=>{for(const task of tasks.splice(0))await task()}
  return {POST,calls,meta,tiktok,siteEvents,runAfter}
}
const request=body=>new Request('https://example.test/api/send-to-mac',{method:'POST',body:JSON.stringify(body)})

test('email quota denial and quota outages fail closed before sending mail',async()=>{
  for(const [options,status] of [[{ipAllowed:false},429],[{emailAllowed:false},429],[{unavailable:true},503]]){
    const {POST,calls}=handler(options)
    assert.equal((await POST(request({email:'test@example.test'}))).status,status)
    assert.equal(calls.some(call=>call.send),false)
  }
})

test('email requests bound bytes, canonicalize recipients and reflect delivery failures',async()=>{
  const {POST,calls}=handler()
  assert.equal((await POST(request({email:'test@example.test',extra:'x'.repeat(5000)}))).status,413)
  const response=await POST(request({email:' TEST@example.test '}))
  assert.equal(response.status,200)
  assert.deepEqual(calls[0],{subject:'email:test@example.test',operation:'send_to_mac_email',limit:3,window:86400})
  assert.equal(calls[1].deadline,true)
  for(const reason of ['undeliverable','internal-provider-detail']){
    const {POST}=handler({sent:false,reason})
    const failed=await POST(request({email:'test@example.test'}))
    assert.equal(failed.status,422)
    assert.equal((await failed.json()).error,reason==='undeliverable'?'undeliverable':'send_failed')
  }
})

test('the wallpaper named in the email comes from the catalog, never the caller',async()=>{
  const send=async(catalog,wallpaperPath)=>{
    const {POST,calls}=handler({catalog})
    const response=await POST(request({email:'test@example.test',wallpaperName:'Call 555 0100 now',wallpaperPath}))
    assert.equal(response.status,200)
    return calls.find(call=>call.send).body
  }
  const catalog=async slug=>slug==='misty-lake'?{id:'misty-lake',name:'Misty Lake'}:null
  assert.deepEqual(await send(catalog,'/wallpaper/call-555-0100/misty-lake'),{email:'test@example.test',wallpaperName:'Misty Lake',wallpaperPath:'/wallpaper/nature/misty-lake'})
  // Unknown wallpaper, a path elsewhere, or no catalog: the link still goes out.
  assert.deepEqual(await send(catalog,'/wallpaper/nature/unknown'),{email:'test@example.test'})
  assert.deepEqual(await send(catalog,'https://example.test/x'),{email:'test@example.test'})
  assert.deepEqual(await send(async()=>{throw Error('offline')},'/wallpaper/nature/misty-lake'),{email:'test@example.test'})
})

test('shared quota sends only an HMAC to the database',async()=>{
  let parameters
  const {consumePublicSubjectQuota}=loadFunctions('lib/http/public-quota.ts',['consumePublicSubjectQuota'],{
    process:{env:{SUPABASE_SERVICE_ROLE_KEY:'offline-only'}},createHmac,
    getSupabaseAdmin:()=>({rpc:async(_name,args)=>{parameters=args;return {data:true,error:null}}}),
  })
  assert.equal(await consumePublicSubjectQuota('email:test@example.test','send_to_mac_email',3,86400),true)
  assert.match(parameters.p_subject_hash,/^[0-9a-f]{64}$/)
  assert.equal(JSON.stringify(parameters).includes('test@example.test'),false)
})

test('a sent link reports a Meta Lead only for ad-cookie visitors, with the shared event id',async()=>{
  const eventId='send_to_mac_0f8a9d3e-2b4c-4d6e-8f10-123456789abc'
  const withClick=handler({cookieJar:{_fbc:'fb.1.1700000000000.abc',_fbp:'fb.1.1700000000000.123'}})
  const ok=await withClick.POST(request({email:'Buyer@Example.test',metaEventId:eventId,utm_source:'meta',utm_campaign:'purchase_tier1'}))
  assert.equal(ok.status,200)
  await withClick.runAfter()
  assert.equal(withClick.meta.length,1)
  assert.equal(withClick.meta[0].event,'Lead')
  assert.equal(withClick.meta[0].eventId,eventId)
  assert.equal(withClick.meta[0].email,'buyer@example.test')
  assert.equal(withClick.meta[0].fbc,'fb.1.1700000000000.abc')
  assert.deepEqual(withClick.siteEvents[0].metadata,{has_wallpaper:false,utm_source:'meta',utm_campaign:'purchase_tier1'})

  // The first-party click id cookie stands in when the pixel's own is missing,
  // and a forged event id is replaced rather than trusted.
  const fallback=handler({cookieJar:{mw_fbc:'fb.1.1700000000000.xyz'}})
  await fallback.POST(request({email:'buyer@example.test',metaEventId:'not-an-id'}))
  await fallback.runAfter()
  assert.equal(fallback.meta[0].fbc,'fb.1.1700000000000.xyz')
  assert.equal(fallback.meta[0].fbp,null)
  assert.match(fallback.meta[0].eventId,/^send_to_mac_[0-9a-f-]{36}$/)
  assert.notEqual(fallback.meta[0].eventId,'not-an-id')

  const noConsent=handler()
  await noConsent.POST(request({email:'buyer@example.test',metaEventId:eventId}))
  await noConsent.runAfter()
  assert.equal(noConsent.meta.length,0)

  const failed=handler({sent:false,cookieJar:{_fbc:'fb.1.1700000000000.abc'}})
  await failed.POST(request({email:'buyer@example.test'}))
  await failed.runAfter()
  assert.equal(failed.meta.length,0)
})

test('a Lead sent from the license page leaves the key out of its address',async()=>{
  const buyer=handler({cookieJar:{_fbp:'fb.1.1700000000000.123',ttclid:'click'}})
  const sent=new Request('https://example.test/api/send-to-mac',{method:'POST',headers:{referer:'https://macwall.app/activate?key=SYNTHETIC-KEY'},body:JSON.stringify({email:'buyer@example.test'})})
  assert.equal((await buyer.POST(sent)).status,200)
  await buyer.runAfter()
  assert.equal(buyer.meta[0].eventSourceUrl,'https://macwall.app/activate')
  assert.equal(buyer.tiktok[0].url,'https://macwall.app/activate')
  assert.equal(JSON.stringify([buyer.meta,buyer.tiktok]).includes('SYNTHETIC-KEY'),false)
})

test('the Meta Lead body hashes the email and drops unknown IPs',async()=>{
  const {createHash}=await import('node:crypto')
  const {metaServerEventBody}=loadFunctions('lib/analytics/meta-server.ts',['metaServerEventBody','hashMetaEmail'],{createHash})
  const body=metaServerEventBody({event:'Lead',eventId:'send_to_mac_x',eventSourceUrl:'https://macwall.app/',email:' Buyer@Example.test ',fbc:'fb.1.1.abc',fbp:null,ip:'unknown',userAgent:'UA'},1_700_000_000_000)
  const [event]=body.data
  assert.equal(event.event_name,'Lead')
  assert.equal(event.event_time,1_700_000_000)
  assert.equal(event.action_source,'website')
  assert.deepEqual(event.user_data.em,[createHash('sha256').update('buyer@example.test').digest('hex')])
  assert.equal(event.user_data.fbc,'fb.1.1.abc')
  assert.equal('client_ip_address' in event.user_data,false)
  assert.equal(JSON.stringify(body).includes('Buyer@Example'),false)
  assert.equal('test_event_code' in body,false)
})
