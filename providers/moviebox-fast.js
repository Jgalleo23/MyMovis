var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36";
var VIDROCK_SITE = "https://vidrock.net";
var MAX_RESULTS = 8;
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

// Schedule supplied in the original plugin.
var SCHEDULE = [127,62,156,42,139,93,31,78,106,156,59,125,46,95,138,28,75,109,158,47,90,140,27,77,126,159,42,92,139,29,78,127,218,17,78,23,81,76,81,89,59,208,106,36,21,143,224,56,18,30,127,40,72,146,100,101,54,13,78,57,189,16,0,70,18,114,20,109,67,62,69,52,120,238,47,16,109,97,207,40,46,241,245,28,102,99,145,121,80,110,223,64,237,126,223,6,229,236,123,56,166,210,62,12,222,60,17,28,179,93,222,52,67,189,232,4,37,222,121,125,117,176,166,61,152,206,121,59,102,90,153,126,192,136,167,114,30,180,182,110,173,233,104,90,214,163,173,186,243,125,212,199,134,205,114,250,30,3,11,193,13,113,225,12,205,249,70,126,211,77,240,16,126,164,152,74,37,234,235,108,214,151,63,171,80,90,77,81,78,89,70,144,230,43,129,35,43,210,199,93,248,159,55,77,134,59,175,7,97,8,146,169,183,159,173,2,231,197,224,83,169,156,166,195,120,15,175,240,83,221,104,173,171,66,95,224,45,121,240,231];

function multiply(a, b) {
  var r = 0;
  while (b) {
    if (b & 1) r ^= a;
    a = ((a << 1) ^ ((a & 128) ? 27 : 0)) & 255;
    b >>>= 1;
  }
  return r;
}
function rotateByte(x, n) {
  return ((x << n) | (x >>> (8 - n))) & 255;
}
function makeSbox() {
  var box = [];
  for (var x = 0; x < 256; x++) {
    var inv = 0;
    if (x) {
      inv = 1;
      for (var j = 0; j < 254; j++) inv = multiply(inv, x);
    }
    box[x] = inv ^ rotateByte(inv, 1) ^ rotateByte(inv, 2) ^
      rotateByte(inv, 3) ^ rotateByte(inv, 4) ^ 99;
  }
  return box;
}
var SBOX = makeSbox();

function encryptBlock(input) {
  var s = input.slice(0, 16);
  var i, r, c, t, o, a, b, d, e, x, y, z, w;
  for (i = 0; i < 16; i++) s[i] ^= SCHEDULE[i];
  for (r = 1; r <= 14; r++) {
    for (i = 0; i < 16; i++) s[i] = SBOX[s[i]];
    t = s[1]; s[1] = s[5]; s[5] = s[9]; s[9] = s[13]; s[13] = t;
    t = s[2]; s[2] = s[10]; s[10] = t;
    t = s[6]; s[6] = s[14]; s[14] = t;
    t = s[15]; s[15] = s[11]; s[11] = s[7]; s[7] = s[3]; s[3] = t;
    if (r !== 14) {
      for (c = 0; c < 4; c++) {
        o = c * 4;
        a = s[o]; b = s[o+1]; d = s[o+2]; e = s[o+3];
        x = multiply(a, 2); y = multiply(b, 2);
        z = multiply(d, 2); w = multiply(e, 2);
        s[o] = x ^ y ^ b ^ d ^ e;
        s[o+1] = a ^ y ^ z ^ d ^ e;
        s[o+2] = a ^ b ^ z ^ w ^ e;
        s[o+3] = x ^ a ^ b ^ d ^ w;
      }
    }
    for (i = 0; i < 16; i++) s[i] ^= SCHEDULE[r * 16 + i];
  }
  return s;
}
function decodeBase64(input) {
  var str = String(input).replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  var out = [], acc = 0, bits = 0;
  for (var i = 0; i < str.length; i++) {
    var v = B64.indexOf(str.charAt(i));
    if (v < 0) throw new Error("Invalid base64");
    acc = (acc << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((acc >>> bits) & 255);
    }
  }
  return out;
}
function decodeUtf8(bytes) {
  var escaped = "";
  for (var i = 0; i < bytes.length; i++) {
    escaped += "%" + ("0" + bytes[i].toString(16)).slice(-2);
  }
  return decodeURIComponent(escaped);
}
function decodeUrl(value) {
  if (typeof value !== "string") return "";
  if (/^https:\/\//i.test(value)) return value;
  try {
    var raw = decodeBase64(value);
    if (raw.length <= 28) return "";
    var block = raw.slice(0, 12).concat([0, 0, 0, 0]);
    var out = [], counter = 2, length = raw.length - 28;
    for (var pos = 0; pos < length; pos += 16) {
      block[12] = (counter >>> 24) & 255;
      block[13] = (counter >>> 16) & 255;
      block[14] = (counter >>> 8) & 255;
      block[15] = counter & 255;
      var key = encryptBlock(block);
      for (var j = 0; j < 16 && pos + j < length; j++) {
        out.push(raw[12 + pos + j] ^ key[j]);
      }
      counter = (counter + 1) >>> 0;
    }
    return decodeUtf8(out);
  } catch (e) { return ""; }
}
function safeUrl(url) {
  if (!/^https:\/\/[^\s/@:?#]+(?::443)?(?:[/?#]|$)/i.test(url)) return false;
  var host = url.match(/^https:\/\/([^/:?#]+)/i)[1].toLowerCase();
  return host !== "localhost" && !/\.local$/.test(host) &&
    !/^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(host);
}
function resolveUrl(base, rel) {
  if (/^https:\/\//i.test(rel)) return rel;
  if (rel.indexOf("//") === 0) return "https:" + rel;
  var origin = base.match(/^https:\/\/[^/?#]+/);
  if (!origin) return "";
  if (rel.charAt(0) === "/") return origin[0] + rel;
  var clean = base.split("#")[0].split("?")[0];
  return clean.slice(0, clean.lastIndexOf("/") + 1) + rel;
}
// 2 = Espanol de Espana, 1 = Espanol sin region indicada, 0 = otro idioma.
function audioPreference(language, name) {
  var lang = String(language || "").trim().toLowerCase().replace(/_/g, "-");
  var label = String(name || "").trim().toLowerCase().replace(/ñ/g, "n");
  var combined = lang + " " + label;
  if (/latino|latin|latam|mexican|mexico|espanol latino/.test(combined)) return 0;
  if (/^es-/.test(lang) && !/^es-es$/.test(lang)) return 0;
  if (/^(en|eng|english|ja|jpn|japanese|fr|fra|french)(-|$)/.test(lang)) return 0;
  if (lang === "es-es" || /\b(castellano|castilian)\b|espanol.*(espana|spain)|spanish.*(espana|spain)/.test(label) ||
      /^(castellano|castilian)$/.test(lang)) return 2;
  if (/^(es|spa|spanish|espanol)$/.test(lang) ||
      /^(es|spa|spanish|espanol)(\s*\([^)]*\))?$/.test(label)) return 1;
  return 0;
}
function attribute(line, key) {
  var re = new RegExp('(?:[:,])' + key + '=(?:"([^"]*)"|([^,]*))', 'i');
  var m = line.match(re);
  return m ? (m[1] !== undefined ? m[1] : m[2]).trim() : "";
}
// Only consider audio groups actually referenced by a video variant.
function masterAudioPreference(master) {
  var lines = String(master || "").split(/\r?\n/);
  var used = {}, tracks = [], hasAudio = false;
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (/^#EXT-X-MEDIA:/i.test(line) && attribute(line, "TYPE").toUpperCase() === "AUDIO") {
      hasAudio = true;
      tracks.push({
        group: attribute(line, "GROUP-ID"),
        score: audioPreference(attribute(line, "LANGUAGE"), attribute(line, "NAME"))
      });
    }
    if (/^#EXT-X-STREAM-INF:/i.test(line)) {
      var group = attribute(line, "AUDIO");
      if (group) used["$" + group] = true;
    }
  }
  var best = 0;
  for (var j = 0; j < tracks.length; j++) {
    if (tracks[j].group && used["$" + tracks[j].group]) {
      best = Math.max(best, tracks[j].score);
    }
  }
  return { score: best, hasAudio: hasAudio };
}
function requestText(url, headers, timeout) {
  var request = fetch(url, { headers: headers }).then(function (r) {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.text();
  });
  if (typeof setTimeout !== "function" || typeof clearTimeout !== "function") return request;
  return new Promise(function (resolve, reject) {
    var timer = setTimeout(function () { reject(new Error("timeout")); }, timeout);
    request.then(function (body) { clearTimeout(timer); resolve(body); },
      function (err) { clearTimeout(timer); reject(err); });
  });
}
function inspectEntry(entry, label) {
  if (!entry || !entry.url) return Promise.resolve([]);
  var url = decodeUrl(entry.url);
  if (!safeUrl(url)) return Promise.resolve([]);
  return requestText(url, { "User-Agent": UA }, 5000).then(function (body) {
    var master = String(body || "").replace(/^\s+/, "");
    if (master.indexOf("#EXTM3U") !== 0 || /placeholder|stand-in|stand_in/i.test(master)) return [];
    var audio = masterAudioPreference(master);
    var score = audio.score;
    // Without separate audio groups, use the API's language metadata.
    if (!audio.hasAudio) score = audioPreference(entry.language || entry.lang, "");
    if (!score) return [];
    var language = score === 2 ? "Espanol (Espana)" : "Espanol";
    // Keep the master URL so the player can select the audio track.
    return [{
      name: "MovieBox Fast",
      title: "MovieBox Fast - " + language + " - " + label,
      url: url,
      quality: "Auto",
      language: language,
      provider: "MovieBox Fast",
      type: "hls",
      headers: { "User-Agent": UA },
      audioScore: score
    }];
  }).catch(function () { return []; });
}
function getStreams(tmdbId, mediaType, season, episode) {
  var id = String(tmdbId || "").trim();
  if (!/^\d+$/.test(id)) return Promise.resolve([]);
  var tv = mediaType === "tv" || mediaType === "series" || (season != null && episode != null);
  var path = tv ? "tv/" + id + "/" + Number(season || 1) + "/" + Number(episode || 1) : "movie/" + id;
  return requestText(VIDROCK_SITE + "/api/" + path, {
    "User-Agent": UA,
    "Referer": VIDROCK_SITE + "/",
    "Origin": VIDROCK_SITE,
    "Accept": "application/json",
    "Accept-Language": "es-ES,es;q=0.9"
  }, 6000).then(function (body) {
    var data = JSON.parse(body);
    return Promise.all([
      inspectEntry(data.Astra, "Astra"),
      inspectEntry(data.Lyra, "Lyra")
    ]);
  }).then(function (results) {
    var streams = results[0].concat(results[1]);
    streams.sort(function (a, b) { return b.audioScore - a.audioScore; });
    return streams.slice(0, MAX_RESULTS).map(function (s) {
      delete s.audioScore;
      return s;
    });
  }).catch(function () { return []; });
}
module.exports = { getStreams: getStreams };

