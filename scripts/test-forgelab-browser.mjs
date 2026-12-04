import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from '../.qa/node_modules/playwright/index.mjs';
const executablePath = process.env.BROWSER_EXECUTABLE_PATH;
let browser;
const base='http://127.0.0.1:4938/';
const port = new URL(base).port;
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', port, '--strictPort'], { stdio: 'ignore' });
const errors=[];
try{
 for (let attempt = 0; attempt < 50; attempt++) {
  try { if ((await fetch(base)).ok) break; } catch {}
  if (attempt === 49) throw new Error('ForgeLabs preview did not start');
  await new Promise(resolve => setTimeout(resolve, 100));
 }
 browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
 const page=await browser.newPage({viewport:{width:430,height:850},reducedMotion:'reduce'});
 page.on('pageerror',error=>errors.push(error.message));
 for(const [locale,code,study,lab,heading,catalog,count,src] of [
  ['pt-br','pt-BR','Estudo','Laboratórios','Bancada de engenharia','Catálogo de ferramentas','77 / 77 ferramentas','pt'],
  ['en','en','Study','Labs','Engineering workbench','Tool directory','77 / 77 tools','en'],
  ['es','es','Estudio','Laboratorios','Bancada de ingeniería','Catálogo de herramientas','77 / 77 herramientas','es'],
 ]){
  await page.goto(base+'?lang='+locale);
  await page.getByRole('heading',{name:heading,exact:true}).waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'),code);
  assert.equal(await page.locator('#leetcode-results article').count(),9);
  await page.locator('#leetcode-difficulty').selectOption('Medium');
  assert.equal(await page.locator('#leetcode-results article').count(),3);
  await page.locator('#leetcode-difficulty').selectOption('');
  const completed = page.locator('#leetcode-results input').first();
  await completed.check();
  await page.reload();
  await page.locator('#leetcode-results input').first().waitFor();
  assert.equal(await page.locator('#leetcode-results input').first().isChecked(),true);
  await page.locator('#leetcode-results input').first().uncheck();

  assert.equal(await page.locator('#catalogo').evaluate(e=>e.open),false);
  assert.equal(await page.locator('#catalog-results article').count(),0);
  assert.match(await page.locator('video source').getAttribute('src'),new RegExp('ci-'+src+'\\.mp4$'));
  await page.locator('video').evaluate(node=>{node.preload='metadata';node.load()});
  await page.waitForFunction(()=>document.querySelector('video').readyState>0);
  assert.equal(await page.locator('.forge-ambient span').first().evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.locator('#catalogo summary').click();
  await page.getByText(count,{exact:true}).waitFor();
  assert.match(await page.locator('#catalogo summary').innerText(),new RegExp(catalog));
  if (locale === 'pt-br') {
   const assertFooterGap = async () => {
    const dimensions = await page.evaluate(() => ({
     gap: document.querySelector('.lab-footer').getBoundingClientRect().top -
      document.querySelector('#lab-cli').getBoundingClientRect().bottom,
     width: document.querySelector('.lab-footer').getBoundingClientRect().width,
     viewport: document.documentElement.clientWidth,
    }));
    assert(dimensions.gap >= 40);
    assert.equal(dimensions.width, dimensions.viewport);
   };
   for (const width of [430, 1188]) {
    await page.setViewportSize({ width, height: 850 });
    await assertFooterGap();
    await page.locator('#lab-cli summary').click();
    await page.locator('#lab-cli pre').waitFor();
    await assertFooterGap();
    await page.locator('#lab-cli summary').click();
   }
   await page.setViewportSize({ width: 430, height: 850 });
  }
  await page.locator('#catalog-search').fill('Wireshark');
  await page.getByRole('heading',{name:'Wireshark',exact:true}).waitFor();
  await page.getByRole('link',{name:study,exact:true}).click();
  await page.locator('#step-logica-problemas').waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'),code);

  assert.equal(await page.locator('.brand b').first().innerText(),study);
  assert.equal(await page.locator('nav a[href="#laboratorios"]').innerText(),lab);
  assert.equal(await page.locator('#laboratorios article').count(),9);
  assert.equal(await page.locator('#roadmap-chapters a').count(),5);
  assert.equal(await page.locator('.roadmap-phase .roadmap-item').count(),20);
  const lessonLayout = await page.locator('.roadmap-item').first().evaluate((node) => {
    const style = getComputedStyle(node);
    return { display: style.display, padding: Number.parseFloat(style.paddingTop), border: Number.parseFloat(style.borderTopWidth) };
  });
  assert.equal(lessonLayout.display, 'grid');
  assert(lessonLayout.padding > 0 && lessonLayout.border > 0);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  if(locale==='es'){
   await page.locator('#language-select').selectOption('en');
   await page.waitForFunction(() => document.querySelector('.brand b').textContent === 'Study');
   await page.locator('#language-select').selectOption('es');
   await page.waitForFunction(() => document.querySelector('.brand b').textContent === 'Estudio');
   await page.locator('nav a[href*="proofs/"]').click();
   await page.waitForFunction(()=>document.documentElement.dataset.localeReady==='es');
   assert.equal(await page.locator('html').getAttribute('lang'),'es');
   assert.equal(await page.locator('.card').count(),60);
  }
 }
 await page.goto(base+'?lang=pt');
 await page.locator('#open-tour').click();
 await page.getByText('Passo 1 de 6',{exact:true}).waitFor();
 assert.equal(await page.locator('#study-link').getAttribute('data-tour-highlight'),'');
 await page.locator('#tour-action').click();
 await page.waitForURL(/study=1/);
 await page.locator('#open-tour').click();
 await page.getByText('Passo 2 de 6',{exact:true}).waitFor();
 await page.locator('#tour-action').click();
 await page.waitForURL(/case=orders/);
 await page.locator('#open-tour').click();
 await page.getByText('Passo 3 de 6',{exact:true}).waitFor();
 assert.equal(await page.locator('[data-case="ci"]').getAttribute('data-tour-highlight'),'');
 await page.locator('#tour-next').click();
 await page.locator('#tour-action').click();
 await page.getByText('77 / 77 ferramentas',{exact:true}).waitFor();
 assert.equal(await page.locator('dialog').evaluate(e=>e.open),true);
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('dialog').evaluate(e=>e.open),false);
 assert.deepEqual(errors,[]);
 console.log('PASS: three locales and media, Study transitions, Spanish proofs, reduced motion, compact tool directory, persistent interactive tour.');
}finally{
 await browser?.close();
 server.kill();
}
