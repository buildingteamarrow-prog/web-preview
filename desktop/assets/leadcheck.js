/* Checks the download form. Used by the website (lead.js) and copied into the Google script by tools/lead/build.mjs, so both follow the same rules.
   LeadCheck.all(form) -> { ok, data (cleaned), err: { field: [English, Thai] } } */
var LeadCheck = (function () {
  var KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890"], BITS = /asdf|sdfg|dfgh|fghj|ghjk|hjkl|qwer|zxcv|xcvb|cvbn|vbnm|ฟหกด|หกดเ|กดเ้|ผปแอ|ปแอิ|ๆไำพ|ไำพะ|พะัี/i;
  var JUNK = ["test", "testing", "tester", "testtest", "ทดสอบ", "ทดลอง", "เทส", "เทสต์", "abc", "abcd", "abcde", "xxx", "xyz", "none", "null", "no", "noname", "nobody", "anonymous", "unknown", "user", "admin", "guest", "demo", "sample", "foo", "bar", "name", "firstname", "lastname", "surname", "company", "ชื่อ", "นามสกุล", "บริษัท", "ไม่มี", "ไม่บอก", "ไม่ระบุ", "ไม่รู้", "ไม่ทราบ", "ไม่มีชื่อ", "na"];
  var TYPO = { "gmail.con": "gmail.com", "gmail.co": "gmail.com", "gmail.cm": "gmail.com", "gmail.om": "gmail.com", "gmail.comm": "gmail.com", "gmail.co.th": "gmail.com", "gmail.net": "gmail.com", "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gmal.com": "gmail.com", "gmil.com": "gmail.com", "gmaill.com": "gmail.com", "gnail.com": "gmail.com", "hotmail.con": "hotmail.com", "hotmail.co": "hotmail.com", "hotmial.com": "hotmail.com", "hotmai.com": "hotmail.com", "hotmal.com": "hotmail.com", "homail.com": "hotmail.com", "outlook.con": "outlook.com", "outlook.co": "outlook.com", "outlok.com": "outlook.com", "yahoo.con": "yahoo.com", "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "icloud.con": "icloud.com", "iclod.com": "icloud.com" };
  var THROW = /(^|\.)(mailinator\.com|guerrillamail\.\w+|sharklasers\.com|10minutemail\.\w+|tempmail\.\w+|temp-mail\.\w+|tempmailo\.com|tempail\.com|yopmail\.\w+|trashmail\.\w+|throwawaymail\.com|getnada\.com|nada\.email|maildrop\.cc|dispostable\.com|fakeinbox\.com|mintemail\.com|moakt\.\w+|mohmal\.com|emailondeck\.com|mailnesia\.com|spamgourmet\.com|mytemp\.email|burnermail\.io|inboxkitten\.com|discard\.email|mail\.tm|1secmail\.\w+|example\.(com|org|net)|test\.com|email\.com)$/i;
  function clean(s) { return String(s == null ? "" : s).normalize("NFC").replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e\u2060\ufeff]/g, " ").replace(/\s+/g, " ").trim(); }
  function bare(s) { return s.toLowerCase().replace(/[\s.'’\-_/&,()]+/g, ""); }
  /* keyboard rows, one letter repeated, or a short piece repeated */
  function mash(s) {
    var b = bare(s), i, j, k, r;
    if (/(.)\1\1/.test(b) || /^(.{1,3})\1{2,}$/.test(b) || BITS.test(b)) return true;
    for (i = 0; i < KEYS.length; i++) for (j = 0; j < 2; j++) { r = j ? KEYS[i].split("").reverse().join("") : KEYS[i]; for (k = 0; k + 5 <= r.length; k++) if (b.indexOf(r.substr(k, 5)) >= 0) return true; }
    return false;
  }
  /* Thai marks and vowels in places where they cannot stand */
  function badThai(s) { return /(^|[^\u0E01-\u0E4E])[\u0E30-\u0E3A\u0E45\u0E47-\u0E4E]/.test(s) || /[\u0E40-\u0E44](?![\u0E01-\u0E2E])/.test(s) || /[\u0E48-\u0E4B]{2}|[\u0E31\u0E34-\u0E3A]{2}/.test(s); }
  function person(v, first) {
    var s = clean(v), b = bare(s), w = first ? ["name", "ชื่อ"] : ["surname", "นามสกุล"];
    if (!b) return [s, ["Enter your " + w[0], "กรอก" + w[1]]];
    var no = [s, ["Enter your real " + w[0], "กรอก" + w[1] + "จริง"]];
    if (/[^\p{L}\p{M} .'’\-]/u.test(s)) return [s, ["Letters only, no numbers or symbols", "ใช้ตัวอักษรเท่านั้น ไม่ใส่ตัวเลขหรือสัญลักษณ์"]];
    if ((s.match(/\p{L}/gu) || []).length < 2) return [s, ["Enter the full " + w[0] + ", not initials", "กรอก" + w[1] + "เต็ม ไม่ใช้ตัวย่อ"]];
    if (s.length > 60 || JUNK.indexOf(b) >= 0 || mash(s) || badThai(s)) return no;
    if (/^[a-z]+$/.test(b) && ((b.length > 3 && !/[aeiouy]/.test(b)) || /[^aeiouy]{6}/.test(b))) return no;
    return [s];
  }
  function company(v) {
    var s = clean(v), b = bare(s);
    if (!b) return [s, ["Enter your company", "กรอกชื่อบริษัท"]];
    if (s.length > 120 || b.length < 2 || !/\p{L}/u.test(s) || /^[=+@\-]/.test(s) || /[<>{}\[\]\\|^~`$*!?;"]/.test(s) || JUNK.indexOf(b) >= 0 || mash(s) || badThai(s)) return [s, ["Enter the real company name. No company? Type Individual", "กรอกชื่อบริษัทจริง ถ้าไม่มีบริษัท ให้พิมพ์ว่า บุคคลทั่วไป"]];
    return [s];
  }
  function phone(v) {
    var s = clean(v).replace(/[๐-๙]/g, function (c) { return c.charCodeAt(0) - 0x0E50; }), ext = "", m = s.match(/\s*(?:ต่อ|ext\.?|#)\s*(\d{1,6})$/i);
    if (m) { ext = m[1]; s = s.slice(0, m.index); }
    var n = s.replace(/[\s().\-]/g, "").replace(/^(\+66|0066|66(?=\d{8,9}$))0?/, "0"), bad = ["Check the number, for example 081 234 5679 or 02 749 8135", "ตรวจเบอร์อีกครั้ง เช่น 081 234 5679 หรือ 02 749 8135"];
    if (!n) return [s, ["Enter your phone number", "กรอกเบอร์ติดต่อ"]];
    if (!/^0[689]\d{8}$/.test(n) && !/^0[23457]\d{7}$/.test(n) && !/^\+(?!66)[1-9]\d{7,14}$/.test(n)) return [n, bad];
    if (/(\d)\1{6}/.test(n) || /(\d\d)\1{3}/.test(n) || /1234567|2345678|3456789|9876543|8765432|7654321/.test(n)) return [n, ["Enter a number we can call", "กรอกเบอร์จริงที่ติดต่อได้"]];
    return [n + (ext ? " ต่อ " + ext : "")];
  }
  function email(v) {
    var s = clean(v).replace(/\s/g, "").toLowerCase(), p = s.split("@"), bad = ["Check the email, for example name@company.com", "ตรวจอีเมลอีกครั้ง เช่น name@company.com"];
    if (!s) return [s, ["Enter your email", "กรอกอีเมล"]];
    if (s.length > 120 || !/^[a-z0-9_][a-z0-9._%+'\-]*@([a-z0-9]([a-z0-9\-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(s) || /\.\.|\.@/.test(s)) return [s, bad];
    if (TYPO[p[1]]) return [s, ["Did you mean " + p[0] + "@" + TYPO[p[1]] + "?", "หมายถึง " + p[0] + "@" + TYPO[p[1]] + " ใช่ไหม"]];
    if (THROW.test(p[1])) return [s, ["Use your work or personal email, not a temporary one", "ใช้อีเมลจริงของบริษัทหรือส่วนตัว ไม่ใช้อีเมลชั่วคราว"]];
    return [s];
  }
  var RULE = { first: function (v) { return person(v, true); }, last: function (v) { return person(v, false); }, company: company, phone: phone, email: email };
  function one(k, v) { return RULE[k](v); }
  function all(f) {
    var d = {}, err = {}, ok = true, k, r;
    for (k in RULE) { r = RULE[k](f && f[k]); d[k] = r[0]; if (r[1]) { err[k] = r[1]; ok = false; } }
    if (!err.first && !err.last && bare(d.first) === bare(d.last)) { err.last = ["Name and surname are the same", "ชื่อกับนามสกุลซ้ำกัน"]; ok = false; }
    ["agree", "news"].forEach(function (k) { if (!f || f[k] !== true) { err[k] = ["Tick this box to download", "ติ๊กช่องนี้ก่อนดาวน์โหลด"]; ok = false; } });
    return { ok: ok, data: d, err: err };
  }
  return { all: all, one: one };
})();
