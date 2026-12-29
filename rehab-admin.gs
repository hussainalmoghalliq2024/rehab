/**
 * Rehab House – Admin API (Google Apps Script)
 * ------------------------------------------------------------
 * Holds the GitHub token server-side and writes expenses to
 * rehab_data.json in the GitHub repo. The website never sees the token.
 *
 * Script Properties required (Project Settings → Script properties):
 *   GITHUB_TOKEN    = fine-grained token (repo: rehab, Contents: Read and write)
 *   ADMIN_PASSWORD  = the password you will type on the website
 *
 * Deploy → New deployment → Web app
 *   Execute as: Me    |    Who has access: Anyone
 */

const CFG = {
  OWNER:  'hussainalmoghalliq2024',
  REPO:   'rehab',
  BRANCH: 'main',
  PATH:   'rehab_data.json'
};

const MAX_FAILS = 5;          // wrong passwords before lockout
const LOCK_SECONDS = 15 * 60; // lockout duration

// ─── Entry point ─────────────────────────────────────────────
function doPost(e) {
  let out;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    checkPassword_(req.password);

    switch (req.action) {
      case 'login':
        out = { ok: true };
        break;

      case 'add': {
        const newId = Utilities.getUuid();
        out = mutate_(doc => {
          const en = clean_(req.entry);
          en.id = newId;
          en.createdAt = new Date().toISOString();
          doc.entries.push(en);
          return 'إضافة مصروف: ' + en.desc + ' (' + en.amount + ')';
        });
        out.id = newId;
        break;
      }

      case 'update':
        out = mutate_(doc => {
          const i = doc.entries.findIndex(x => x.id === (req.entry && req.entry.id));
          if (i < 0) throw new Error('السجل غير موجود');
          const en = clean_(req.entry);
          en.id = doc.entries[i].id;
          en.createdAt = doc.entries[i].createdAt;
          if (doc.entries[i].source) en.source = doc.entries[i].source;
          if (doc.entries[i].receipt) en.receipt = doc.entries[i].receipt;
          en.updatedAt = new Date().toISOString();
          doc.entries[i] = en;
          return 'تعديل مصروف: ' + en.desc;
        });
        break;

      case 'delete':
        out = mutate_(doc => {
          const i = doc.entries.findIndex(x => x.id === req.id);
          if (i < 0) throw new Error('السجل غير موجود');
          const removed = doc.entries.splice(i, 1)[0];
          return 'حذف مصروف: ' + removed.desc;
        });
        break;

      case 'import':
        out = mutate_(doc => {
          if (doc.excelRetired) throw new Error('تم نقل بيانات Excel مسبقاً');
          const imported = (req.entries || []).map(x => {
            const en = clean_(x, true);
            en.id = Utilities.getUuid();
            en.source = 'excel-import';
            en.createdAt = new Date().toISOString();
            return en;
          });
          doc.entries = imported.concat(doc.entries);
          doc.excelRetired = true;
          return 'نقل ' + imported.length + ' سجل من Excel';
        });
        break;

      case 'receipt': {
        const b64 = String(req.image || '');
        if (!b64 || b64.length > 8000000) throw new Error('صورة الإيصال غير صالحة أو كبيرة جداً');
        const path = 'receipts/' + String(req.id).replace(/[^a-zA-Z0-9-]/g, '') + '-' + Date.now() + '.jpg';
        out = mutate_(doc => {
          const i = doc.entries.findIndex(x => x.id === req.id);
          if (i < 0) throw new Error('السجل غير موجود');
          putFile_(path, b64, null, 'إيصال: ' + doc.entries[i].desc);
          doc.entries[i].receipt = path;
          return 'ربط إيصال: ' + doc.entries[i].desc;
        });
        break;
      }

      default:
        throw new Error('إجراء غير معروف');
    }
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out))
                       .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, service: 'rehab-admin' }))
                       .setMimeType(ContentService.MimeType.JSON);
}

// ─── Auth with brute-force lockout ───────────────────────────
function checkPassword_(pw) {
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('fails') || 0);
  if (fails >= MAX_FAILS) throw new Error('محاولات كثيرة خاطئة، حاول بعد 15 دقيقة');

  const real = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
  if (!real) throw new Error('ADMIN_PASSWORD غير مضبوط في Script Properties');

  if (typeof pw !== 'string' || pw !== real) {
    cache.put('fails', String(fails + 1), LOCK_SECONDS);
    throw new Error('unauthorized');
  }
  cache.remove('fails');
}

// ─── Validation ──────────────────────────────────────────────
// lenient = true for Excel import: keeps old rows as they were
// (paid rows without a date, refunds/negative amounts, original status text).
function clean_(x, lenient) {
  if (!x || typeof x !== 'object') throw new Error('بيانات غير صالحة');
  const s = (v, max) => String(v == null ? '' : v).trim().slice(0, max || 200);

  const amount = Math.round(Number(x.amount) * 100) / 100;
  if (!isFinite(amount) || (lenient ? amount === 0 : amount <= 0)) throw new Error('المبلغ غير صالح');

  const desc = s(x.desc, 300) || (lenient ? '-' : '');
  if (!desc) throw new Error('الوصف مطلوب');

  const status = lenient ? (s(x.status, 50) || 'مستقبلي')
                         : (s(x.status) === 'مدفوع' ? 'مدفوع' : 'مستقبلي');
  const date = s(x.date, 10);
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('صيغة التاريخ غير صالحة');
  if (!lenient && status === 'مدفوع' && !date) throw new Error('التاريخ مطلوب للمصروف المدفوع');

  return {
    date: date,
    phase: s(x.phase, 50),
    desc: desc,
    provider: s(x.provider, 120) || 'Unknown',
    category: s(x.category, 120) || 'General',
    subCategory: s(x.subCategory, 120) || 'غير محدد',
    amount: amount,
    status: status
  };
}

// ─── GitHub read-modify-write (locked) ───────────────────────
function mutate_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const cur = readDoc_();
    const msg = fn(cur.doc);
    cur.doc.updatedAt = new Date().toISOString();
    writeDoc_(cur.doc, cur.sha, msg);
    return { ok: true, doc: cur.doc };
  } finally {
    lock.releaseLock();
  }
}

function gh_() {
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) throw new Error('GITHUB_TOKEN غير مضبوط في Script Properties');
  return {
    Authorization: 'Bearer ' + token,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };
}

function contentsUrl_(path) {
  return 'https://api.github.com/repos/' + CFG.OWNER + '/' + CFG.REPO +
         '/contents/' + (path || CFG.PATH).split('/').map(encodeURIComponent).join('/');
}

function readDoc_() {
  const res = UrlFetchApp.fetch(contentsUrl_() + '?ref=' + CFG.BRANCH,
                                { headers: gh_(), muteHttpExceptions: true });
  const code = res.getResponseCode();
  if (code === 404) return { doc: { version: 1, excelRetired: false, entries: [] }, sha: null };
  if (code !== 200) throw new Error('GitHub read failed (' + code + ')');

  const j = JSON.parse(res.getContentText());
  const text = Utilities.newBlob(Utilities.base64Decode(j.content.replace(/\n/g, '')))
                        .getDataAsString('UTF-8');
  const doc = JSON.parse(text || '{}');
  if (!Array.isArray(doc.entries)) doc.entries = [];
  doc.excelRetired = !!doc.excelRetired;
  doc.version = 1;
  return { doc: doc, sha: j.sha };
}

function writeDoc_(doc, sha, message) {
  putFile_(CFG.PATH, Utilities.base64Encode(JSON.stringify(doc, null, 1), Utilities.Charset.UTF_8), sha, message);
}

function putFile_(path, base64Content, sha, message) {
  const body = { message: message, branch: CFG.BRANCH, content: base64Content };
  if (sha) body.sha = sha;

  const res = UrlFetchApp.fetch(contentsUrl_(path), {
    method: 'put',
    contentType: 'application/json',
    headers: gh_(),
    payload: JSON.stringify(body),
    muteHttpExceptions: true
  });
  const code = res.getResponseCode();
  if (code !== 200 && code !== 201) {
    throw new Error('GitHub write failed (' + code + '): ' + res.getContentText().slice(0, 200));
  }
}
