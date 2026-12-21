// Playwright. Isolierte Browserkontexte, ausschließlich synthetische Daten.
const assert=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offline-test-')),src=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),file=path.join(dir,'index.html'),url=pathToFileURL(file).href
const errors=[],requests=[]
const hooks='mergeCrm,openDealDialog,importVcard,exportVcard,saveData,get state(){return state},chance,pipeline,renderAll,markDirty,attach:setupRtc'
const cut=src.lastIndexOf('})();',src.indexOf('// Native Schaltflächen')-1)
assert.ok(cut>0)
fs.writeFileSync(file,src.slice(0,cut)+'\nwindow.testApi={'+hooks+'};\n'+src.slice(cut))
async function dashboardCounts(browser,url,width){
 const p=await browser.newPage({viewport:{width,height:900},colorScheme:width===320?'light':'dark'})
 try{
  p.setDefaultTimeout(7500)
  await p.route(/^https?:/,r=>r.abort())
  await p.goto(url)
  await p.click('[data-deal-id="d-5"]')
  await p.selectOption('#dStage','won')
  await p.click('#dealForm [type=submit]')
  await p.selectOption('#companyFilter','Demokunde 05 · Gesundheit')
  const won=await p.innerText('#pipeKpis')
  await p.click('[data-view=dashboard]')
  const one=await p.innerText('#dashKpis')
  await p.click('[data-view=contacts]')
  await p.click('#btnNewContact');await p.fill('#cName','Beispiel');await p.fill('#cCompany','Ohne Geschäfte')
  await p.click('#contactForm [type=submit]')
  await p.click('[data-view=pipeline]')
  await p.selectOption('#companyFilter','Ohne Geschäfte')
  await p.click('[data-view=dashboard]')
  const zero=await p.innerText('#dashKpis')
  await p.click('[data-view=pipeline]');await p.selectOption('#companyFilter','')
  await p.click('[data-view=dashboard]')
  const many=await p.innerText('#dashKpis')
  assert.match(won,/31.000\s*€\s*1 Abschluss\b/)
  assert.match(one,/1 gewonnen \/ 0 verloren/)
  assert.match(zero,/0 Deals gesamt/)
  assert.match(many,/[2-9] Deals gesamt/)
  assert.match(one,/31.000\s*€\s*1 Deal gesamt/)
  return {width,won,one,zero,many}
 }finally{await p.context().close()}
}
async function main(engine){
 const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})
 async function page(profile='',context){
  const c=context||await browser.newContext({offline:engine==='chromium'&&profile!=='rtc',timezoneId:'Europe/Berlin'})
  await c.route(/^https?:/,r=>r.abort())
  const p=await c.newPage();p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',r=>{
   if(profile==='origin'&&r.isNavigationRequest()&&r.url()==='https://probe.invalid/')return
   if(/^https?:/.test(r.url()))requests.push(r.url())
  })
  p.on('dialog',d=>d.dismiss())
  if(profile==='absent')await p.addInitScript(()=>{
    Object.defineProperty(window,'toolManager',{value:undefined})
    Object.defineProperty(document,'modelContext',{value:undefined})
  })
  if(['draft','chrome','both'].includes(profile))await p.addInitScript(mode=>{
    // Testdoubles für die beiden Plattformprofile, niemals in der Anwendung
    window.registered=[]
    if(mode!=='chrome')Object.defineProperty(window,'toolManager',{value:{registerTool:t=>registered.push(['draft',t])}})
    if(mode!=='draft')Object.defineProperty(document,'modelContext',{value:{registerTool:t=>registered.push(['chrome',t])}})
  },profile)
  if(profile==='origin'){
   // Ausschließlich lokal abgefangener gemeinsamer Ursprung. WebKit isoliert
   // BroadcastChannel bei Datei-URLs, auch wenn beide Tabs die Datenbank teilen.
   await p.route('https://probe.invalid/',r=>r.fulfill({path:file,contentType:'text/html; charset=utf-8'}))
   await p.goto('https://probe.invalid/')
  }else await p.goto(url)
  await p.waitForTimeout(150)
  assert.ok(await p.evaluate(()=>!!window.testApi),errors.join('\n'))
  return p
 }
 try{
 for(const width of [320,390])await dashboardCounts(browser,url,width)
 {
  const ui=await page()
  const kpi=()=>ui.innerText('#pipeKpis')
  assert.match(await kpi(),/1 Abschluss\b/)
  await ui.setViewportSize({width:320,height:820})
  const [first,other]=await ui.evaluate(()=>{
   const {state,renderAll}=testApi
   const c=state.contacts[0],d=state.contacts.find(x=>x.company&&x.company!==c.company)
   state.deals=[{...state.deals[0],stage:'won',contactId:c.id},
    {...state.deals[1],stage:'won',contactId:c.id},{...state.deals[2],stage:'lost',contactId:d.id},
    {...state.deals[3],stage:'lead',contactId:c.id}]
   state.activities=[{...state.activities[0],contactId:c.id,done:false}]
   renderAll();return [c.company,d.company]
  })
  const select=ui.getByRole('combobox',{name:'Firma in Pipeline und Dashboard'})
  assert.ok((await select.boundingBox()).height>=44)
  await select.selectOption(first)
  assert.match(await kpi(),/2 Abschlüsse/);assert.match(await kpi(),/1 aktiver Deal/);assert.match(await kpi(),/1 offenes Follow-up/)
  await select.selectOption(other)
  assert.match(await kpi(),/0 Abschlüsse/);assert.match(await kpi(),/0 aktive Deals/);assert.match(await kpi(),/0 offene Follow-ups/)
  await select.selectOption('');assert.match(await kpi(),/2 Abschlüsse/)
  await ui.context().close()
 }
 if(engine==='chromium'){
  const leader=await page('rtc'),visitor=await page('rtc')

  for(const tab of [leader,visitor]){
   await tab.setViewportSize({width:320,height:820})
   await tab.click('#btnCollab');await tab.fill('#iceUrl','')
   assert.match(await tab.textContent('#rtcProgress'),/Nicht verbunden/)
   assert.ok(await tab.isDisabled('#rtcDisconnect'))
  }
  await visitor.fill('#rtcRemote','{}');await visitor.click('#btnRtcAccept')
  await visitor.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.includes('vollständige Angebot'))
  for(let i=0;i<2;i++){
   await leader.click('#btnRtcOffer');await leader.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.startsWith('Angebot bereit'))
   await visitor.fill('#rtcRemote',await leader.inputValue('#rtcLocal'))
   await visitor.click('#btnRtcAccept');await visitor.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.startsWith('Antwort bereit'))
   await leader.fill('#rtcRemote',await visitor.inputValue('#rtcLocal'));await leader.click('#btnRtcAnswer')
   for(const tab of [leader,visitor]){
    await tab.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.startsWith('Nachrichtenkanal offen'))
    assert.equal(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true)
   }
   await leader.click('#rtcDisconnect')
   for(const tab of [leader,visitor])await tab.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.startsWith('Nicht verbunden'))
  }
  await visitor.context().close();await leader.context().close()
 }
 const p=await page(),click=s=>p.locator(s).click(),fill=(s,v)=>p.locator(s).fill(v),val=s=>p.inputValue(s),txt=s=>p.locator(s).textContent()
 const visual=await page()
 await visual.click('[data-view=dashboard]')
 for(const width of [320,390,1366])for(const colorScheme of ['dark','light']){
  await visual.setViewportSize({width,height:820});await visual.emulateMedia({colorScheme})
  assert.ok(await visual.locator('#funnelSvgHost').evaluate(host=>{
   const rect=host.getBoundingClientRect()
   return host.scrollWidth===host.clientWidth&&Array.from(host.querySelectorAll('text')).every(t=>{
    const area=t.getBoundingClientRect()
    return area.left>=rect.left-.1&&area.right<=rect.right+.1
   })
  }))
  const labels=await visual.locator('#funnelSvgHost svg text').evaluateAll(nodes=>nodes.map(el=>{
   const style=getComputedStyle(el)
   return [style.fill,parseFloat(style.fontSize)*el.getScreenCTM().a,style.color]
  }))
  assert.ok(labels.length>=2)
  assert.ok(labels.every(([ink,h])=>h>=11.5&&(colorScheme==='light'||ink!=='rgb(34, 30, 50)'&&ink!=='rgb(102, 99, 118)')),JSON.stringify(labels))
  assert.ok(await visual.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 await visual.context().close()
 const localDay=await page()
 await localDay.clock.setFixedTime(new Date('2027-01-01T00:01:00+01:00'))
 await localDay.click('#btnNewDeal')
 assert.equal(await localDay.inputValue('#dClose'),'2027-01-31')
 await localDay.keyboard.press('Escape')
 await localDay.click('[data-view=activities]');await localDay.click('#btnNewActivity')
 assert.equal(await localDay.inputValue('#aDue'),'2027-01-03')
 await localDay.context().close()
 const actionPage=await page()
 for(const width of [320,1366]){
  await actionPage.setViewportSize({width,height:820})

  const card=actionPage.locator('[data-deal-id]').first()
  assert.match(await card.ariaSnapshot(),/button .*Geschäft bearbeiten/)
  assert.equal(await card.locator('button').count(),0)
  await card.evaluate(el=>{el.activations=0;if(!el.counted)el.addEventListener('click',()=>el.activations++);el.counted=true})
  for(const key of ['Enter','Space']){
   await card.focus();await actionPage.keyboard.press('Shift+Tab');await actionPage.keyboard.press('Tab')
   assert.ok(await card.evaluate(el=>document.activeElement===el))
   await actionPage.keyboard.press(key)
   await actionPage.waitForSelector('dialog[open]')
   assert.ok((await card.getAttribute('aria-label')).includes(await actionPage.inputValue('#dTitle')))
   await actionPage.keyboard.press('Escape');await actionPage.waitForFunction(()=>!document.querySelector('dialog[open]'))
   assert.ok(await card.evaluate(el=>document.activeElement===el))
  }
  assert.equal(await card.evaluate(el=>el.activations),2)
 }
 await actionPage.context().close()
 for(const width of [320,390,768,1280]){
  await p.setViewportSize({width,height:860});await p.emulateMedia({colorScheme:width%3?'dark':'light'})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Breite '+width)
 }
 await p.keyboard.press('Tab');assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'BODY')
 const expected={"get_pipeline_forecast": ["deals", "contacts"]}
 const absent=await page('absent')
 assert.equal(await absent.evaluate(()=>!!window.toolManager||!!document.modelContext),false)
 await absent.context().close()
 for(const profile of ['both','draft','chrome']){
  const t=await page(profile),results=await t.evaluate(async()=>{
    const data=[]
    for(const [kind,x] of registered){
      const props=kind==='draft'?x.naturalLanguageProperties:x
      const input=x.name==='check_json'?{json:'{"private":"SYNTHETIC_1729"}'}:{}
      const value=await x.execute(input)
      data.push({kind,name:x.name,props:JSON.parse(JSON.stringify(props)),value})
      if(x.name==='check_json'&&(await x.execute({json:'{'})).valid!==false)throw Error('JSON')
    }
    return data
  })
  assert.deepEqual(results.map(x=>x.name).sort(),Object.keys(expected).sort())
  for(const {kind,name,props,value} of results){
   assert.equal(kind,profile==='chrome'?'chrome':'draft')
   assert.ok(props.description.length)
   const {inputSchema:input,outputSchema:output}=props
   assert.equal(input.type,'object');assert.equal(input.additionalProperties,false)
   assert.deepEqual(input.required,name==='check_json'?['json']:[])
   assert.deepEqual(Object.keys(input.properties),input.required)
   assert.equal(output.type,'object');assert.equal(output.additionalProperties,false)
   assert.deepEqual(Object.keys(output.properties).sort(),[...expected[name]].sort())
   assert.deepEqual(output.required.sort(),[...expected[name]].sort())
   assert.deepEqual(Object.keys(value).sort(),[...expected[name]].sort())
   for(const key of expected[name]){
    const flag=key==='requested'||key==='valid'
    assert.equal(output.properties[key].type,flag?'boolean':'integer')
    if(flag)assert.equal(value[key],key==='valid')
    else assert.ok(Number.isSafeInteger(value[key])&&value[key]>=0)
   }
   assert.equal(props.annotations.readOnlyHint,!('requested' in value))
  }
  await t.context().close()
 }
 await p.emulateMedia({colorScheme:'light'})
 const narrow=await page()
 for(const width of [320,390]){
  await narrow.setViewportSize({width,height:800})
  for(const view of ["contacts"]){
   await narrow.locator('[data-view="'+view+'"]').first().click()
   const region=narrow.locator('[role=region][aria-label*="horizontal"]:visible').first()
   await region.locator('td,th').first().waitFor({state:'attached'})
   await region.focus()
   await narrow.keyboard.press('ArrowRight')
   assert.ok(await region.evaluate(r=>r.clientWidth<=innerWidth&&r.scrollWidth>=r.clientWidth&&
     [...r.querySelectorAll('td,th')].every(c=>!c.offsetWidth||c.offsetWidth>=4*parseFloat(getComputedStyle(c).fontSize))&&
     document.documentElement.scrollWidth<=innerWidth+1))
  }
 }
 await narrow.context().close()
 assert.deepEqual(await p.evaluate(()=>{
 const {state,chance,pipeline,renderAll,markDirty}=testApi
 state.deals=state.deals.slice(0,2);state.deals.forEach((d,i)=>Object.assign(d,{amount:i?500:1000,probability:i?80:40,stage:'lead'}))
 const forecast=()=>pipeline().filter(d=>d.stage!=='won'&&d.stage!=='lost').reduce((n,d)=>n+d.amount*chance(d),0)
 const a=forecast();state.deals[0].stage='won';renderAll();markDirty()
 return [a,forecast(),state.deals[0].amount*chance(state.deals[0])]
 }),[800,400,1000])
 assert.match(await txt('#pipeKpis'),/400/);assert.match(await txt('#dashKpis'),/400/)
 await p.waitForTimeout(300);await p.reload();await p.waitForFunction(()=>testApi.state.deals.length===2)

 const adr=String.raw`ADR;TYPE=WORK:;;Testweg 3\nHaus B;Testort;;12345;DE`
 await p.evaluate(adr=>testApi.importVcard(['BEGIN:VCARD','VERSION:3.0','FN:Adressprobe',adr,'ADR:;;Zweite Adresse;;;;','END:VCARD'].join('\r\n')),adr)
 const vcard=p.waitForEvent('download')
 const size=await p.evaluate(()=>{
   testApi.state.contacts[0].notes='A, B;\nTest'
   testApi.exportVcard();return testApi.state.contacts.length
 })
 const vc=fs.readFileSync(await (await vcard).path(),'utf8')
 assert.ok(vc.includes(adr))
 assert.deepEqual(await p.evaluate(vc=>{
  testApi.state.contacts=[]
  testApi.importVcard(vc);testApi.importVcard(vc)
  return [testApi.state.contacts.length,testApi.state.contacts[0].notes,testApi.state.contacts.find(x=>x.name==="Adressprobe").addressLines.length]
 },vc),[size,'A, B;\nTest',2])

 if(engine==='chromium'){
  const host=await page('rtc'),guest=await page('rtc')
  const connect=async()=>{
   for(const [p,init] of [[host,true],[guest,false]])await p.evaluate(init=>{
    const pc=window.peer=new RTCPeerConnection({iceServers:[]})
    const attach=ch=>{window.link=ch;window.packets=[];ch.addEventListener('message',e=>packets.push(e.data));testApi.attach(ch)}
    if(init)attach(pc.createDataChannel('offline'));else pc.ondatachannel=e=>attach(e.channel)
    window.negotiate=async desc=>{
     if(desc)await pc.setRemoteDescription(desc)
     await pc.setLocalDescription(desc?await pc.createAnswer():await pc.createOffer())
     if(pc.iceGatheringState!=='complete')await new Promise(r=>pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')r()})
     return pc.localDescription.toJSON()
    }
   },init)
   const offer=await host.evaluate(()=>negotiate()),answer=await guest.evaluate(d=>negotiate(d),offer)
   await host.evaluate(d=>peer.setRemoteDescription(d),answer)
   for(const p of [host,guest])await p.waitForFunction(()=>window.link?.readyState==='open')
  }
  await connect()
  await host.evaluate(()=>link.send('{'))
  await host.waitForTimeout(140)
  await host.evaluate(()=>{testApi.state.deals.push({...testApi.state.deals[0],id:"fixture"});testApi.markDirty()})
  await guest.waitForFunction(()=>testApi.state.deals.some(x=>x.id==="fixture"))
  await host.evaluate(()=>link.close());await guest.waitForFunction(()=>link.readyState==='closed')
  for(const p of [host,guest])await p.evaluate(()=>peer.close())
  await connect()
  await guest.waitForFunction(()=>packets.length>0)
  for(const p of [host,guest])await p.evaluate(()=>peer.close())
 }

 if(engine==='chromium')for(const network of ['tabs','rtc']){
  const host=await page(network),guest=await page(network,network==='tabs'?host.context():undefined)
  host.removeAllListeners('dialog');host.on('dialog',d=>d.accept())
  const connect=async()=>{
   for(const [p,init] of [[host,true],[guest,false]])await p.evaluate(init=>{
    const pc=window.peer=new RTCPeerConnection({iceServers:[]})
    const attach=ch=>{window.link=ch;window.packets=[];ch.addEventListener('message',e=>packets.push(e.data));testApi.attach(ch)}
    if(init)attach(pc.createDataChannel('offline'));else pc.ondatachannel=e=>attach(e.channel)
    window.negotiate=async desc=>{
     if(desc)await pc.setRemoteDescription(desc)
     await pc.setLocalDescription(desc?await pc.createAnswer():await pc.createOffer())
     if(pc.iceGatheringState!=='complete')await new Promise(r=>pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')r()})
     return pc.localDescription.toJSON()
    }
   },init)
   const offer=await host.evaluate(()=>negotiate()),answer=await guest.evaluate(d=>negotiate(d),offer)
   await host.evaluate(d=>peer.setRemoteDescription(d),answer)
   for(const p of [host,guest])await p.waitForFunction(()=>window.link?.readyState==='open')
  }
  if(network==='rtc')await connect()
  const openContact=t=>t.click('[data-edit-contact="c-1"]')
  const saveContact=t=>t.click('#contactForm [type=submit]')
  for(const t of [host,guest]){await t.click('[data-view=contacts]');await openContact(t)}
  await host.fill('#cName','Neue Person');await saveContact(host);await host.waitForTimeout(680)
  await guest.fill('#cPhone','Test 42');await saveContact(guest)
  const contactSaved=t=>t.waitForFunction(()=>testApi.state.contacts.some(c=>c.id==='c-1'&&c.name==='Neue Person'&&c.phone==='Test 42'))
  for(const t of [host,guest]){await contactSaved(t);await openContact(t)}
  await host.fill('#cCompany','Firma A');await saveContact(host)
  await guest.fill('#cCompany','Firma B');await saveContact(guest)
  for(const t of [host,guest])await t.waitForFunction(()=>document.querySelector('#contactsTable').innerText.includes('Konflikt'))
  await openContact(host);assert.equal(await host.locator('[data-resolve=company]').count(),2)
  await host.locator('[data-resolve=company]').filter({hasText:'Firma A'}).click()
  const checkContact=t=>t.waitForFunction(()=>testApi.state.contacts.some(c=>c.id==='c-1'&&c.company==='Firma A'&&c.edits.length===5))
  for(const t of [host,guest]){await checkContact(t);await t.click('[data-view=pipeline]')}
  const write=(tab,id)=>tab.evaluate(id=>{
    const fn=s=>{
      const list=s.deals
      const old=list.find(x=>x.id===id)
      const update={id,title:'Änderung '+id,updatedAt:Math.max((old?.updatedAt||0)+1,Date.now())}
      if(old)Object.assign(old,update)
      else list.push({...structuredClone(list[0]),...update})
    }
    fn(testApi.state);testApi.markDirty();testApi.renderAll()
  },id)
  const remove=id=>host.evaluate(id=>{testApi.openDealDialog(testApi.state.deals.find(x=>x.id===id));document.querySelector("#btnDelDeal").click()},id)
  const wait=(tab,id)=>tab.waitForFunction(id=>testApi.state.deals.some(x=>x.id===id),id)
  const exists=(tab,id)=>tab.evaluate(id=>testApi.state.deals.some(x=>x.id===id),id)
  const show=tab=>tab.locator('[data-deal-id="d-5"]').click()
  const submit=tab=>tab.click('#dealForm [type=submit]')
  await Promise.all([show(host),show(guest)])
  await host.fill('#dTitle','Parallel');await guest.fill('#dAmount','14700');await guest.fill('#dProb','50')
  await Promise.all([submit(host),submit(guest)])
  const check=async tab=>{
    await tab.waitForFunction(()=>testApi.state.deals.some(d=>d.id==='d-5'&&d.title==='Parallel'&&d.amount===14700))
    assert.equal(await tab.evaluate(()=>{const d=testApi.state.deals.find(x=>x.id==='d-5');return d.amount*testApi.chance(d)}),7350)
  }
  await check(host);await check(guest)
  await Promise.all([show(host),show(guest)])
  if(network==='rtc'){
   for(const t of [host,guest])await t.evaluate(()=>peer.close())
   await guest.waitForFunction(()=>link.readyState==='closed')
  }
  await host.fill('#dTitle','Titel A');await guest.fill('#dTitle','Titel B')
  await submit(host);await submit(guest)
  if(network==='rtc')await connect()
  for(const t of [host,guest])await t.waitForFunction(()=>document.querySelector('[data-deal-id="d-5"]').innerText.includes('Konflikt'))
  await show(host)
  assert.equal(await host.locator('[data-resolve=title]').count(),2)
  await host.locator('[data-resolve=title]').filter({hasText:'Titel A'}).click()
  const resolved=tab=>tab.waitForFunction(()=>testApi.state.deals.some(x=>x.id==='d-5'&&x.title==='Titel A'&&x.amount===14700&&x.edits.length===6))
  await resolved(host);await resolved(guest)
  await host.click('[data-view=contacts]');await host.locator('#companies').evaluate(e=>e.closest('details').open=true)
  assert.ok(await host.getByRole('button',{name:/Geschäfte der Firma anzeigen/}).count()>0)
  await host.locator('#companies button').first().click()
  assert.ok(await host.inputValue('#companyFilter'))
  await host.selectOption('#companyFilter','')
  await write(host,'gone');await wait(guest,'gone')
  const old=await guest.evaluate(()=>structuredClone(testApi.state))
  await remove('gone');await guest.waitForTimeout(300)
  await write(guest,'other');await wait(host,'other')
  const bad=[await exists(host,'gone'),await exists(guest,'gone')]
  console.log('Reproduktion',network,JSON.stringify(bad))
  assert.deepEqual(bad,[false,false])
  await host.evaluate(s=>testApi.mergeCrm(s),old)
  assert.equal(await exists(host,'gone'),false)
  if(network==='rtc'){
   await write(host,'conflict');await wait(guest,'conflict')
   for(const t of [host,guest])await t.evaluate(()=>peer.close())
   await guest.waitForFunction(()=>link.readyState==='closed')
   await remove('conflict');await write(guest,'conflict')
   await connect()
   await guest.waitForFunction(()=>!testApi.state.deals.some(x=>x.id==='conflict'))
   await guest.waitForSelector('#syncConflicts')
   for(const t of [host,guest])await t.evaluate(()=>peer.close())
  }
  await host.waitForTimeout(380)
  for(const t of [host,guest]){
   await t.reload();await contactSaved(t);await checkContact(t);await wait(t,'other');await resolved(t);assert.equal(await exists(t,'gone'),false)
   if(network==='rtc')assert.equal(await exists(t,'conflict'),false)
  }
  if(network==='rtc')await guest.waitForSelector('#syncConflicts')
  await host.context().close();if(network==='rtc')await guest.context().close()
 }

 // Testdoubles for both storage backends, scoped to this temporary page.
 const linkSource=await page()
 await linkSource.click('[data-view=contacts]');await linkSource.click('[data-edit-contact="c-1"]');await linkSource.fill('#cName','Linkprobe');await linkSource.click('#contactForm [type=submit]')
 await linkSource.waitForTimeout(500)
 await linkSource.click('#btnCollab');await linkSource.click('#btnShareHash')
 await linkSource.waitForFunction(()=>document.querySelector('#shareHashOut').value.includes('#snap='))
 const sharedLink=await linkSource.inputValue('#shareHashOut')
 assert.ok(sharedLink.startsWith(url+'#snap='))
 await linkSource.context().close()
 for(const withData of [true,false]){
  const target=await page()
  if(withData){
   await target.click('[data-view=contacts]');await target.click('[data-edit-contact="c-1"]');await target.fill('#cName','Vorher');await target.click('#contactForm [type=submit]')
   await target.waitForTimeout(500)
   await target.goto(url+'?open=1'+sharedLink.slice(url.length))
   await target.waitForTimeout(400)
   assert.equal(await target.evaluate(()=>testApi.state.contacts.some(x=>x.name==='Linkprobe')),false)
  }
  target.removeAllListeners('dialog');target.on('dialog',d=>d.accept())
  await target.goto(url+'?open=2'+sharedLink.slice(url.length))
  const transferred=t=>t.waitForFunction(()=>!location.hash&&testApi.state.contacts.some(x=>x.name==='Linkprobe'))
  await transferred(target);await target.reload();await transferred(target)
  const other=await page('',target.context());await transferred(other)
  const backup=other.waitForEvent('download')
  await other.locator('#btnExpJson').evaluate(b=>b.click())
  const content=fs.readFileSync(await (await backup).path(),'utf8')
  assert.match(content,/Linkprobe/)
  await target.context().close()
 }
 const denied=await page()
 await denied.evaluate(async()=>{
   const fail=()=>{throw new DOMException('Test','QuotaExceededError')}
   IDBDatabase.prototype.transaction=fail
   Storage.prototype.setItem=fail
   await testApi.saveData(testApi.state)
 })
 assert.ok(await denied.isVisible('#writeProblem'))
 assert.doesNotMatch(await denied.locator('body').innerText(),/Lokal gespeichert/)
 await denied.context().close()
 for(const width of [320,390]){
  const context=await browser.newContext({hasTouch:true,viewport:{width,height:820},reducedMotion:'reduce'})
  const user=await page('',context)
  const open=async p=>{await p.click('[data-view=activities]');await p.waitForSelector('[data-activity]')}
  await open(user)
  const records=async p=>Object.fromEntries(await p.evaluate(()=>testApi.state.activities.map(a=>[a.id,a.done])))
  const expected=await records(user)
  await user.evaluate(()=>{window.toggles=0;document.addEventListener('change',e=>{if(e.target.hasAttribute('data-activity'))toggles++},true)})
  let count=0
  for(const id of ['a-3','a-4','a-1','a-2']){
   const box=user.locator('[data-activity="'+id+'"]')
   for(const pause of [450,400,0,350]){
    const label=await box.getAttribute('aria-label')
    assert.ok(label.endsWith(expected[id]?'wieder öffnen':'als erledigt markieren'))
    await user.getByRole('checkbox',{name:label,exact:true}).tap()
    expected[id]=!expected[id]
    if(pause)await user.waitForTimeout(pause)
    assert.equal(await user.evaluate(()=>toggles),++count)
    assert.equal(await box.isChecked(),expected[id])
    assert.deepEqual(await records(user),expected)
   }
  }
  const other=await page('',context)
  await open(other)
  await Promise.all([user.tap('[data-activity="a-3"]'),other.tap('[data-activity="a-4"]')])
  expected['a-3']=true;expected['a-4']=false
  const converged=client=>client.waitForFunction(()=>testApi.state.activities.find(x=>x.id==='a-3').done&&!testApi.state.activities.find(x=>x.id==='a-4').done)
  for(const client of [user,other]){
   await client.bringToFront()
   await converged(client)
   const download=client.waitForEvent('download')
   await client.click('#btnData');await client.click('#btnExpJson')
   const rows=JSON.parse(fs.readFileSync(await (await download).path(),'utf8')).activities
   assert.deepEqual(Object.fromEntries(rows.map(a=>[a.id,a.done])),expected)
   await client.keyboard.press('Escape')
  }
  await user.waitForTimeout(650)
  for(const client of [user,other]){
   await client.reload();await open(client)
   assert.deepEqual(await records(client),expected)
  }
  if(engine==='webkit'){
   const a=await page('origin',context),b=await page('origin',context)
   await open(a);await open(b)
   await a.tap('[data-activity="a-3"]')
   await b.waitForFunction(()=>testApi.state.activities.find(x=>x.id==='a-3').done)
   await b.tap('[data-activity="a-4"]')
   await converged(a);await converged(b)
  }
  const dl=other.waitForEvent('download')
  await other.click('#btnData');await other.click('#btnExpJson')
  const rows=JSON.parse(fs.readFileSync(await (await dl).path(),'utf8')).activities
  assert.deepEqual(Object.fromEntries(rows.map(a=>[a.id,a.done])),expected)
  await context.close()
 }
 // Lokale Datei ohne verlässlichen Nachrichtenkanal. Auch ein bereits geöffneter
 // Exportdialog und ein paralleler ungesicherter Entwurf müssen verwendbar bleiben.
 {
  const context=await browser.newContext({hasTouch:true,viewport:{width:320,height:820}})
  const a=await page('',context),b=await page('',context)
  for(const t of [a,b])await t.tap('[data-view=activities]')
  const exportRows=async tab=>{
    const download=tab.waitForEvent('download')
    await tab.click('#btnExpJson')
    const data=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'))
    await tab.keyboard.press('Escape')
    return data.activities
  }
  await b.tap('#btnData')
  await a.tap('[data-activity="a-3"]')
  await a.waitForFunction(()=>document.querySelector('#saveStatus').textContent.includes('Lokal gespeichert'))
  await b.bringToFront()
  assert.equal((await exportRows(b)).find(x=>x.id==='a-3').done,true)
  await b.waitForFunction(()=>document.querySelector('[data-activity="a-3"]').checked)
  await b.tap('[data-activity="a-4"]')
  await a.bringToFront()
  await a.waitForFunction(()=>!document.querySelector('[data-activity="a-4"]').checked)
  await a.tap('#btnData')
  assert.equal((await exportRows(a)).find(x=>x.id==='a-4').done,false)
  for(const tab of [a,b]){
    await tab.tap('[data-view=pipeline]')
    await tab.tap('[data-deal-id="d-5"]')
  }
  await b.fill('#dAmount','4500')
  await a.fill('#dTitle','Dateiprobe')
  await a.tap('#dealForm [type=submit]')
  await b.bringToFront()
  await b.waitForFunction(()=>testApi.state.deals.find(d=>d.id==='d-5').title==='Dateiprobe')
  assert.equal(await b.inputValue('#dAmount'),'4500')
  assert.ok(await b.isVisible('#dealDialog'))
  await b.tap('#dealForm [type=submit]')
  await a.bringToFront()
  await a.waitForFunction(()=>testApi.state.deals.find(d=>d.id==='d-5').amount===4500)
  for(const tab of [a,b]){
   await tab.tap('[data-deal-id="d-5"]')
   assert.equal(await tab.inputValue('#dTitle'),'Dateiprobe')
   await tab.fill('#dTitle',tab===a?'Fassung A':'Fassung B')
  }
  await a.tap('#dealForm [type=submit]')
  await b.bringToFront()
  await b.waitForFunction(()=>testApi.state.deals.find(d=>d.id==='d-5').title==='Fassung A')
  assert.equal(await b.inputValue('#dTitle'),'Fassung B')
  await b.tap('#dealForm [type=submit]')
  await a.bringToFront()
  await a.waitForFunction(()=>document.querySelector('[data-deal-id="d-5"]').innerText.includes('Konflikt'))
  await a.waitForTimeout(500)
  const marker=()=>a.evaluate(()=>localStorage.getItem('crm-pipeline-desk-v1:file-change'))
  const saved=await marker()
  await a.waitForTimeout(1400)
  assert.equal(await marker(),saved)
  await a.reload();await a.tap('[data-deal-id="d-5"]')
  const choices=await a.locator('[data-resolve=title]').allTextContents()
  assert.equal(choices.length,2)
  for(const text of ['Fassung A','Fassung B'])assert.ok(choices.some(x=>x.includes(text)))
  assert.equal(await a.inputValue('#dAmount'),'4500')
  await context.close()
 }
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
 console.log(engine,'OK')
 }finally{await browser.close()}
}
;(async()=>{try{for(const engine of (process.argv.slice(2).length?process.argv.slice(2):['chromium','webkit']))await main(engine)}finally{fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
