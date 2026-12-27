'use strict';

/* Traduzioni secondarie (arabo, urdu, cinese, romeno): Impostazioni tradotte
 * in ogni sezione e riga live del bus senza residui inglesi o italiani.
 * La rete esterna è chiusa come negli altri test e2e. */

const { test, expect } = require('@playwright/test');

const ORIGINE = 'http://127.0.0.1:' + Number(process.env.PORTA_E2E || 8124);

async function inLingua(page, codice) {
  await page.addInitScript((lingua) => {
    try {
      if (!localStorage.getItem('tperzc_lingua_v1')) localStorage.setItem('tperzc_lingua_v1', lingua);
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
      localStorage.setItem('tperzc_versione_dati_v1', 'prova-stabile');
    } catch (errore) { /* nulla */ }
  }, codice);
}

async function senzaRete(page, codice, opzioni) {
  await inLingua(page, codice);
  const conHellobus = !!(opzioni && opzioni.hellobusRisposta);
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(ORIGINE)) return route.continue();
    if (conHellobus && (url.includes('hellobus') || url.includes('tper.it'))) {
      return route.fulfill({
        status: 200,
        contentType: 'text/plain; charset=utf-8',
        body: opzioni.hellobusRisposta(url)
      });
    }
    return route.abort();
  });
  await page.route('**/data/versione.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schema: 1, versione: 'prova-stabile', conteggi: null })
  }));
}

async function chiudiOnboarding(page) {
  const onboarding = page.locator('#onboarding');
  try {
    await onboarding.waitFor({ state: 'visible', timeout: 3000 });
  } catch (errore) {
    return;
  }
  await page.locator('#onboarding button').first().click();
  await expect(onboarding).toBeHidden();
}

async function apriImpostazioni(page) {
  await page.locator('#btn-menu').click();
  await page.locator('#menu-impostazioni').click();
  await expect(page.locator('#impostazioni')).toBeVisible();
}

async function percorsoFisso(page) {
  await page.addInitScript(() => {
    const originale = Date;
    const adesso = new originale(2026, 10, 28, 9, 0, 0).getTime();
    class Orologio extends originale {
      constructor(...argomenti) {
        if (argomenti.length) super(...argomenti);
        else super(adesso);
      }
      static now() { return adesso; }
    }
    window.Date = Orologio;
    let tempoFisso = null;
    Object.defineProperty(window, 'Tempo', {
      configurable: true,
      get() { return tempoFisso; },
      set(valore) {
        if (valore && typeof valore === 'object') {
          try { valore.aggiornaDaRisposta = () => null; } catch (errore) { /* nulla */ }
        }
        tempoFisso = valore;
      }
    });
    const tappe = [
      { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 32700, arrivo: 33020, fermate: 3, attesa: 0, camminoPrima: null, forma: 0 },
      { tipo: 3, linea: '27', da: '1', a: '4305', partenza: 33262, arrivo: 34000, fermate: 2, attesa: 242, camminoPrima: null, forma: 0 }
    ];
    const base = {
      richiesta: 9 * 3600,
      partenza: tappe[0].partenza,
      arrivo: tappe[tappe.length - 1].arrivo,
      cambi: tappe.length - 1,
      tappe: tappe
    };
    let reale = null;
    Object.defineProperty(window, 'TPERRouting', {
      configurable: true,
      get() { return reale; },
      set(valore) {
        reale = valore;
        valore.calcola = () => JSON.parse(JSON.stringify(Object.assign({ cambi: 0, camminoIniziale: 0, camminoFinale: 0, attesaIniziale: 0 }, base)));
        valore.alternative = () => [];
        valore.graduatoria = (pool) => pool;
        valore.punteggio = () => null;
        valore.disponibile = () => true;
        valore.carica = () => Promise.resolve();
        valore.fermateDisponibili = () => [];
        valore.impostaCammini = () => {};
        valore.formaCorsa = () => null;
        valore.tratta = () => null;
        valore.caricaTracciati = () => Promise.resolve();
      }
    });
  });
}

const LINGUE = [
  {
    codice: 'ar',
    testi: [
      'الإشعارات والتذكيرات', 'المظهر', 'الخدمة', 'بياناتك', 'المعلومات ومصادر البيانات',
      'خريطة دون اتصال', 'صمت الإشعارات الفورية', 'إرسال إشعار تجريبي',
      'حفظ المنطقة الظاهرة', 'ماذا يعرف التطبيق عنك', 'اتصل بـ 112', 'إعادة الإعداد الأولي',
      'تطبيق غير رسمي', 'سياسة الخصوصية',
      'عيّن مفضلاً أولاً: يبدأ التذكير من هناك.',
      'لا توجد رحلة محفوظة: احسب المسار المنزل → العمل واضغط «حفظ كرحلة أيام العمل» في الملخص.',
      'تصمت الإشعارات التلقائية من 23:00–06:00. آخر حافلة وتذكير أيام العمل يصلان مع ذلك.',
      'تبقى بلاطات الخريطة التي شاهدتها على الهاتف: لا تُنزَّل مرة أخرى وتعمل المنطقة دون اتصال.'
    ],
    da: 'من', a: 'إلى',
    residui: ['Notifications and reminders', 'Appearance', 'Settings', 'Offline map', 'Your data', 'Save the visible area',
      'Notifiche e promemoria', 'Imposta prima un preferito', 'Nessun viaggio salvato']
  },
  {
    codice: 'ur',
    testi: [
      'اطلاعات اور یاد دہانیاں', 'ظاہری شکل', 'سروس', 'آپ کا ڈیٹا', 'معلومات اور ڈیٹا کے ذرائع',
      'آف لائن نقشہ', 'پش خاموشی', 'آزمائشی اطلاع بھیجیں', 'نظر آنے والا علاقہ محفوظ کریں',
      'ایپ آپ کے بارے میں کیا جانتی ہے', '112 پر کال کریں', 'غیر سرکاری ایپ', 'رازداری کی پالیسی',
      'پہلے ایک پسندیدہ مقرر کریں: یاد دہانی وہیں سے شروع ہوتی ہے۔',
      'کوئی سفر محفوظ نہیں: گھر → کام کا راستہ نکالیں اور خلاصے میں «ہفتہ وار سفر کے طور پر محفوظ کریں» دبائیں۔',
      'خودکار پش 23:00–06:00 سے خاموش رہتے ہیں۔ آخری بس اور کاروباری دن کی یاد دہانی پھر بھی آتی ہے۔',
      'دیکھے گئے نقشے کے ٹائل فون پر رہتے ہیں: دوبارہ ڈاؤن لوڈ نہیں ہوتے اور علاقہ آف لائن کام کرتا ہے۔'
    ],
    da: 'سے', a: 'تک',
    residui: ['Notifications and reminders', 'Appearance', 'Settings', 'Offline map', 'Your data', 'Save the visible area',
      'Notifiche e promemoria', 'Imposta prima un preferito', 'Nessun viaggio salvato']
  },
  {
    codice: 'zh',
    testi: [
      '通知和提醒', '外观', '服务', '你的数据', '信息和数据来源', '离线地图', '推送免打扰',
      '发送测试通知', '保存可见区域', '应用了解你的哪些信息', '拨打 112', '非官方应用', '隐私政策',
      '请先设置一个收藏地点：提醒从那里出发。',
      '尚未保存行程：计算 家 → 工作 路线，并在摘要中点击“保存为工作日行程”。',
      '自动推送在 23:00–06:00 保持安静。末班车和工作日提醒仍会送达。',
      '已查看的地图瓦片保留在手机上：不会重新下载，该区域可离线使用。'
    ],
    da: '从', a: '到',
    residui: ['Notifications and reminders', 'Appearance', 'Settings', 'Offline map', 'Your data', 'Save the visible area',
      'Notifiche e promemoria', 'Imposta prima un preferito', 'Nessun viaggio salvato']
  },
  {
    codice: 'ro',
    testi: [
      'Notificări și memento-uri', 'Aspect', 'Serviciu', 'Datele tale', 'Informații și surse de date',
      'Hartă offline', 'Liniște pentru notificările push', 'Trimite o notificare de test',
      'Salvează zona vizibilă', 'Ce știe aplicația despre tine', 'Sună la 112', 'Aplicație neoficială',
      'Politica de confidențialitate',
      'Setează mai întâi un preferat: memento-ul pornește de acolo.',
      'Nicio călătorie salvată: calculează traseul Acasă → Muncă și apasă „Salvează ca navetă zilnică” în rezumat.',
      'Notificările push automate tac de la 23:00–06:00. Ultimul autobuz și memento-ul zilnic ajung oricum.',
      'Placile hărții deja văzute rămân pe telefon: nu se descarcă din nou și zone funcționează offline.'
    ],
    da: 'De la', a: 'La',
    residui: ['Notifications and reminders', 'Appearance', 'Settings', 'Offline map', 'Your data', 'Save the visible area',
      'Notifiche e promemoria', 'Imposta prima un preferito', 'Nessun viaggio salvato']
  }
];

for (const lingua of LINGUE) {
  test('in ' + lingua.codice + ' Impostazioni è tradotta in ogni sezione', async ({ page }) => {
    await senzaRete(page, lingua.codice);
    await page.goto('/');
    await chiudiOnboarding(page);
    await apriImpostazioni(page);
    const box = page.locator('#impostazioni');
    await box.locator('details').evaluateAll((ds) => ds.forEach((d) => { d.open = true; }));

    for (const testo of lingua.testi) {
      await expect(box).toContainText(testo);
    }
    // Il contesto distingue «Da» e «A» dalle linee chiamate A.
    const silenzio = box.locator('.push-silenzio-campo');
    await expect(silenzio.nth(0).locator('span').first()).toHaveText(lingua.da);
    await expect(silenzio.nth(1).locator('span').first()).toHaveText(lingua.a);

    // Attributi tradotti.
    await expect(page.locator('#impostazioni-indietro')).not.toHaveAttribute('aria-label', 'Back to menu');
    await expect(page.locator('#menu-push-silenzio-da')).not.toHaveAttribute('aria-label', 'Start of push quiet hours');

    for (const residuo of lingua.residui) {
      await expect(box).not.toContainText(residuo);
    }
  });
}

test('in cinese la riga live del bus dice «· 09:07» e non «at 09:07»', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page, 'zh', {
    hellobusRisposta: (url) => {
      const target = decodeURIComponent(url);
      if (/fermata=10002(&|$)/.test(target) && /linea=25(&|$)/.test(target)) {
        return 'TperHellobus: 25 DaSatellite 09:07 (Bus 5151)';
      }
      return 'TperHellobus: NESSUNA ALTRA CORSA';
    }
  });
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  const live = page.locator('#live-percorso');
  await expect(live).toContainText('· 09:07', { timeout: 20000 });
  await expect(live).not.toContainText('at 09:07');
  await expect(live).not.toContainText('ore 09:07');
  await expect(live).not.toContainText('ore');
  await expect(page.locator('[data-azione="dettagli"]')).toBeVisible({ timeout: 20000 });
  await page.locator('[data-azione="dettagli"]').first().click();
  const dettaglio = page.locator('#vista-risultato .dettaglio');
  await expect(dettaglio).toBeVisible({ timeout: 20000 });
  await expect(dettaglio).not.toContainText('at 09:07');
  await expect(dettaglio).not.toContainText('ore 09:07');
});
