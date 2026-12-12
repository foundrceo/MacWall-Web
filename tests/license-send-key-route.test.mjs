import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
import {loadFunctions} from './source-harness.mjs'

const js=ts.transpileModule(fs.readFileSync('lib/http/bounded-json.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText
const {readBoundedJson,RequestBodyError}=await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)

function handler({ipAllowed=true,unavailable=false,status=200,answer={ok:true,message:'If that matches a purchase…'}}={}) {
  const calls=[]
  const {POST}=loadFunctions('app/api/license/send-key/route.ts',['POST'],{
    NextResponse:{json:Response.json},
    readBoundedJson,RequestBodyError,
    checkIpLimit:()=>({limited:false}),clientIpFromRequest:()=> '192.0.2.1',
    getCatalogSupabaseOrigin:()=> 'https://project.test',
    process:{env:{SUPABASE_SERVICE_ROLE_KEY:'service-offline'}},
    consumePublicQuota:async(_req,operation,limit,window)=>{calls.push({operation,limit,window});if(unavailable)throw Error('offline');return ipAllowed},
    fetch:async(url,options)=>{calls.push({url,headers:options.headers,body:JSON.parse(options.body),deadline:Boolean(options.signal)});return Response.json(answer,{status})},
  })
  return {POST,calls}
}
const request=body=>new Request('https://example.test/api/license/send-key',{method:'POST',body:JSON.stringify(body)})

test('lost-key form asks the license server once per visitor quota, as a trusted caller', async()=>{
  const {POST,calls}=handler()
  const res=await POST(request({query:' buyer@example.test '}))
  assert.equal(res.status,200)
  assert.deepEqual(await res.json(),{ok:true},'the page shows its own wording; nothing about the purchase comes back')
  assert.deepEqual(calls[0],{operation:'send_key_web_ip',limit:10,window:3600})
  assert.equal(calls[1].url,'https://project.test/functions/v1/macwall-license-verify')
  assert.equal(calls[1].headers.Authorization,'Bearer service-offline')
  assert.equal(calls[1].headers['x-macwall-client-ip'],'192.0.2.1','the function limits the visitor, not the Worker\'s address')
  assert.deepEqual(calls[1].body,{action:'send_key',query:'buyer@example.test'})
  assert.equal(calls[1].deadline,true)
})

test('lost-key form fails closed and maps errors without detail', async()=>{
  for(const [options,expected] of [[{ipAllowed:false},429],[{unavailable:true},503],[{status:429,answer:{ok:false,error:'rate_limited'}},429],[{status:503,answer:{ok:false}},502],[{status:400,answer:{ok:false,error:'invalid_query'}},400]]){
    const {POST,calls}=handler(options)
    const res=await POST(request({query:'buyer@example.test'}))
    assert.equal(res.status,expected,JSON.stringify(options))
    if(options.ipAllowed===false||options.unavailable) assert.equal(calls.some(c=>c.url),false,'no lookup without quota')
  }
  const {POST}=handler()
  assert.equal((await POST(request({query:''}))).status,400)
  assert.equal((await POST(request({query:'x'.repeat(300)}))).status,400)
  assert.equal((await POST(request({query:'x',extra:'y'.repeat(5000)}))).status,413)
})

test('the contact page links the lost-key form', () => {
  const page=fs.readFileSync('app/(product)/contact/page.tsx','utf8')
  assert.ok(page.includes('<ContactBento'),'the contact page renders the bento')
  const bento=fs.readFileSync('components/contact/contact-bento.tsx','utf8')
  assert.ok(bento.includes('id="resend-key"')&&bento.includes('<ResendKeyForm'))
  const form=fs.readFileSync('components/company/resend-key-form.client.tsx','utf8')
  assert.ok(form.includes('/api/license/send-key'))
})
