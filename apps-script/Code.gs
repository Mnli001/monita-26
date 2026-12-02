// Monita API v2. Install in the EXISTING bound Apps Script project.
// Script properties: SPREADSHEET_ID (existing workbook ID), ADMIN_PASSCODE (new private password).
var API_VERSION = 2;
var DEFAULT_ROSTER = [
      { id: 's01', num: 1,  name: 'Бүрэндүүрэн',   gender: 'M', genderLabel: 'Эрэгтэй' },
      { id: 's02', num: 2,  name: 'Гүлдаурен',     gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's03', num: 3,  name: 'Энх-Учрал',     gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's04', num: 4,  name: 'Үлэмж',         gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's05', num: 5,  name: 'Өлзийт',        gender: 'M', genderLabel: 'Эрэгтэй' },
      { id: 's06', num: 6,  name: 'Нарангэрэл',    gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's07', num: 7,  name: 'Мягмаржав',     gender: 'M', genderLabel: 'Эрэгтэй' },
      { id: 's08', num: 8,  name: 'Цэлмэг',        gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's09', num: 9,  name: 'Энхжаргал',     gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's10', num: 10, name: 'Даариймаа',     gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's11', num: 11, name: 'Алтангадас',    gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's12', num: 12, name: 'Долгор',        gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's13', num: 13, name: 'Өлзийт-Эрдэнэ', gender: 'M', genderLabel: 'Эрэгтэй' },
      { id: 's14', num: 14, name: 'Болортамир',    gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's15', num: 15, name: 'Хишигсүрэн',    gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's16', num: 16, name: 'Золбоо',        gender: 'M', genderLabel: 'Эрэгтэй' },
      { id: 's17', num: 17, name: 'Дунгармаа',     gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's18', num: 18, name: 'Эрдэнэчимэг',   gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's19', num: 19, name: 'Асралт',        gender: 'M', genderLabel: 'Эрэгтэй' },
      { id: 's20', num: 20, name: 'Энххүслэн',     gender: 'M', genderLabel: 'Эрэгтэй' },
      { id: 's21', num: 21, name: 'Даваадорж',     gender: 'M', genderLabel: 'Эрэгтэй' },
      { id: 's22', num: 22, name: 'Оюундарь',      gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's23', num: 23, name: 'Анужин',        gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's24', num: 24, name: 'Чинболор',      gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's25', num: 25, name: 'Золбаяр',       gender: 'M', genderLabel: 'Эрэгтэй' },
      { id: 's26', num: 26, name: 'Жаргал-Эрдэнэ', gender: 'M', genderLabel: 'Эрэгтэй' },
      { id: 's27', num: 27, name: 'Цог--Эрдэнэ',   gender: 'M', genderLabel: 'Эрэгтэй' },
      { id: 's28', num: 28, name: 'Энх-Жаргал',    gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's29', num: 29, name: 'Нандин-Эрдэнэ', gender: 'F', genderLabel: 'Эмэгтэй' },
      { id: 's30', num: 30, name: 'Азжаргал',      gender: 'M', genderLabel: 'Эрэгтэй' }
    ];
var DRAW_HEADERS = ["drawerId","Цаг","Оролцогч","Хүйс","targetId","Сугалсан хүн","Хүлээн авагч хүйс","Алтан Монита","ПИН"];
var ROSTER_HEADERS = ["id","num","name","gender","genderLabel"];
function props_() { return PropertiesService.getScriptProperties(); }
function setupMonita() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("Run from the script bound to the existing spreadsheet.");
  props_().setProperty("SPREADSHEET_ID", ss.getId());
}
function spreadsheet_() {
  var id = props_().getProperty("SPREADSHEET_ID");
  if (!id) throw new Error("Set SPREADSHEET_ID in Script Properties or run setupMonita.");
  return SpreadsheetApp.openById(id);
}
function drawSheet_(ss) {
  var sh = ss.getSheetByName(props_().getProperty("DRAW_SHEET_NAME") || "Sheet1");
  if (!sh) throw new Error("Existing draw sheet not found. Set DRAW_SHEET_NAME.");
  if (!sh.getLastRow()) sh.appendRow(DRAW_HEADERS);
  var h = sh.getRange(1,1,1,9).getDisplayValues()[0];
  if (h[0] !== "drawerId" || h[4] !== "targetId" || h[8] !== "ПИН") throw new Error("Draw sheet headers do not match. No data changed.");
  return sh;
}
function readDraws_(sh) {
  if (sh.getLastRow() < 2) return [];
  var rows=sh.getRange(2,1,sh.getLastRow()-1,9).getDisplayValues().filter(function(r){return r[0];}).map(function(r){
    return {drawerId:r[0],timestamp:r[1],drawer:r[2],drawerGender:r[3],targetId:r[4],target:r[5],targetGender:r[6],isGoldenMonita:false,pin:r[8]};
  });
  var by=new Map(rows.map(function(r){return [r.drawerId,r.targetId];}));
  rows.forEach(function(r){r.isGoldenMonita=r.drawerId!==r.targetId && by.get(r.targetId)===r.drawerId;});
  return rows;
}
function syncGoldenFlags_(sh){
  if(sh.getLastRow()<2)return;
  var rows=sh.getRange(2,1,sh.getLastRow()-1,9).getDisplayValues(), by=new Map();
  rows.forEach(function(r){if(r[0])by.set(r[0],r[4]);});
  var flags=rows.map(function(r){return [r[0] && r[0]!==r[4] && by.get(r[4])===r[0]?"Тийм":"Үгүй"];});
  sh.getRange(2,8,flags.length,1).setValues(flags);
}
// Explicit one-time migration. Only invalid self-draws are removed.
// Call from the Apps Script editor; never runs automatically or through the public API.
function repairLegacySelfDraws(){
  var lock=LockService.getScriptLock();
  lock.waitLock(15000);
  try{
    var ss=spreadsheet_(), ds=drawSheet_(ss);
    var bad=readDraws_(ds).filter(function(d){return d.drawerId===d.targetId;});
    if(bad.length){
      var stamp=Utilities.formatDate(new Date(),"Asia/Ulaanbaatar","yyyyMMdd_HHmmss");
      var backup=ds.copyTo(ss); backup.setName("BeforeSelfRepair_"+stamp+"_"+Utilities.getUuid().slice(0,6)); backup.hideSheet();
      deleteMatching_(ds,function(r){return !!r[0] && r[0]===r[4];});
    }
    syncGoldenFlags_(ds);
    changed_(); SpreadsheetApp.flush();
    console.log("Invalid self-draws reset: "+bad.length+". Other draw targets and PINs preserved.");
    return {reset:bad.length};
  }finally{lock.releaseLock();}
}
function person_(id,name,g,num) {
  g=g==="M"?"M":"F"; return {id:String(id),num:num,name:String(name).trim(),gender:g,genderLabel:g==="M"?"Эрэгтэй":"Эмэгтэй"};
}
function rosterSheet_(ss,draws) {
  var sh=ss.getSheetByName("Roster");
  if(sh) {
    if(!sh.getLastRow()) throw new Error("Empty Roster tab: verify data before migration.");
    var h=sh.getRange(1,1,1,5).getDisplayValues()[0];
    if(h[0]!=="id" || h[2]!=="name") throw new Error("Roster headers do not match.");
    return sh;
  }
  // First deployment only: preserve original IDs and recover any additional IDs present in old draws.
  var list=DEFAULT_ROSTER.map(function(p,i){return person_(p.id,p.name,p.gender,i+1);});
  var known={}; list.forEach(function(p){known[p.id]=true;});
  draws.forEach(function(d){
    [[d.drawerId,d.drawer,d.drawerGender],[d.targetId,d.target,d.targetGender]].forEach(function(a){
      if(!a[0] || known[a[0]]) return;
      if(!a[1] || ["Эрэгтэй","Эмэгтэй"].indexOf(a[2])===-1) throw new Error("Existing draw references an unknown participant. Review migration.");
      known[a[0]]=true; list.push(person_(a[0],a[1],a[2]==="Эрэгтэй"?"M":"F",list.length+1));
    });
  });
  sh=ss.insertSheet("Roster"); sh.appendRow(ROSTER_HEADERS);
  if(list.length) sh.getRange(2,1,list.length,5).setValues(list.map(rosterRow_));
  return sh;
}
function rosterRow_(p){return [p.id,p.num,p.name,p.gender,p.genderLabel];}
function readRoster_(sh) {
  if(sh.getLastRow()<2)return [];
  return sh.getRange(2,1,sh.getLastRow()-1,5).getDisplayValues().filter(function(r){return r[0] && r[2];}).map(function(r,i){return person_(r[0],r[2],r[3],i+1);});
}
function normalize_(s){return String(s||"").trim().toLowerCase().replace(/--+/g,"-").replace(/\s+/g," ");}
function revision_(){return Number(props_().getProperty("REVISION_V2")||0);}
function recent_(){try{return JSON.parse(props_().getProperty("RECENT_ADMIN_OPS_V2")||"[]");}catch(e){return [];}}
function settings_(){return {allowGoldenMonita:props_().getProperty("ALLOW_GOLDEN_MONITA")!=="false"};}
function changed_(id) {
  var p=props_(), rev=revision_()+1;
  if(id){var recent=recent_(); recent.push(id); p.setProperties({REVISION_V2:String(rev),RECENT_ADMIN_OPS_V2:JSON.stringify(recent.slice(-30))});}
  else p.setProperty("REVISION_V2",String(rev));
}
var REVEAL_AT_MS = new Date("2026-12-07T09:00:00+08:00").getTime();
function publicReveal_(draws,roster,now){
  if(now<REVEAL_AT_MS)return null;
  var names=new Map(roster.map(function(p){return [p.id,p.name];}));
  var valid=draws.filter(function(d){return d.drawerId!==d.targetId && names.has(d.drawerId) && names.has(d.targetId);});
  var by=new Map(valid.map(function(d){return [d.drawerId,d.targetId];}));
  return {
    pairs:valid.map(function(d){return {drawerId:d.drawerId,drawer:names.get(d.drawerId),targetId:d.targetId,target:names.get(d.targetId),isGoldenMonita:by.get(d.targetId)===d.drawerId};}),
    pending:roster.filter(function(p){return !by.has(p.id);}).map(function(p){return {id:p.id,name:p.name};})
  };
}
function publicRecord_(d){
  return {drawerId:d.drawerId,drawer:d.drawer,drawerGender:d.drawerGender,targetId:d.targetId,target:d.target,targetGender:d.targetGender,isGoldenMonita:d.isGoldenMonita,timestamp:d.timestamp};
}
function snapshot_(ds,rs,status,extra){
  SpreadsheetApp.flush();
  var draws=readDraws_(ds),roster=readRoster_(rs),now=Date.now();
  var out={status:status||"ok",apiVersion:API_VERSION,matchingVersion:3,revealVersion:1,revision:revision_(),
    serverNow:now,revealAt:REVEAL_AT_MS,revealOpen:now>=REVEAL_AT_MS,
    draws:draws.map(function(d){return {drawerId:d.drawerId,invalidSelf:d.drawerId===d.targetId};}),
    roster:roster,settings:settings_(),recentAdminOps:recent_(),
    publicReveal:publicReveal_(draws,roster,now)};
  Object.keys(extra||{}).forEach(function(k){out[k]=extra[k];}); return out;
}
function privateSnapshot_(ds,rs,p){
  if(!authorized_(p))return snapshot_(ds,rs,"unauthorized");
  return snapshot_(ds,rs,"ok",{adminDraws:readDraws_(ds)});
}
// The public API never returns a PIN. Existing four-digit PINs are checked on the server.
function ownSnapshot_(ds,rs,p){
  var id=String(p.drawerId||""),pin=String(p.pin||"");
  if(!/^[a-zA-Z0-9_-]{3,100}$/.test(id)||!/^\d{4}$/.test(pin))return snapshot_(ds,rs,"invalid_pin");
  var d=readDraws_(ds).find(function(x){return x.drawerId===id;});
  if(!d || d.drawerId===d.targetId)return snapshot_(ds,rs,"not_drawn");
  var cache=CacheService.getScriptCache(),key="pin_attempt_"+id;
  if(Number(cache.get(key)||0)>=5)return snapshot_(ds,rs,"pin_rate_limited");
  if(String(d.pin)!==pin){
    cache.put(key,String(Number(cache.get(key)||0)+1),600);
    return snapshot_(ds,rs,"invalid_pin");
  }
  cache.remove(key);
  return snapshot_(ds,rs,"ok",{ownDraw:publicRecord_(d)});
}
function json_(v){return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON);}
function authorized_(p){var secret=props_().getProperty("ADMIN_PASSCODE");return !!secret && String(p.adminPasscode||"")===secret;}
function deleteMatching_(sh,predicate,width){
  if(sh.getLastRow()<2)return 0;
  var rows=sh.getRange(2,1,sh.getLastRow()-1,width||9).getDisplayValues(),count=0;
  for(var i=rows.length-1;i>=0;i--)if(predicate(rows[i])){sh.deleteRow(i+2);count++;}
  return count;
}
// A Golden Monita is a reciprocal pair; self-draws are always forbidden.
function chooseRecipient_(drawer,list,draws,allowGolden) {
  var by=new Map(draws.map(function(d){return [d.drawerId,d.targetId];}));
  var taken=new Set(draws.map(function(d){return d.targetId;}));
  var targets=list.filter(function(p){return !taken.has(p.id);});
  var givers=list.filter(function(p){return p.id!==drawer.id && !by.has(p.id);});
  function permitted(g,t,assigned){return g.id!==t.id && (allowGolden || assigned.get(t.id)!==g.id);}
  // Verify a complete continuation exists before committing the current draw.
  // MRV backtracking also handles the no-reciprocal-pair option.
  function feasible(gs,ts,assigned,budget){
    if(!gs.length)return !ts.length;
    if(--budget.left<0)return false;
    var best=0, opts=null;
    for(var i=0;i<gs.length;i++){
      var c=ts.filter(function(t){return permitted(gs[i],t,assigned);});
      if(!c.length)return false;
      if(opts===null || c.length<opts.length){best=i;opts=c;}
    }
    var g=gs[best], rest=gs.filter(function(_,i){return i!==best;});
    for(var j=0;j<opts.length;j++){
      var t=opts[j]; assigned.set(g.id,t.id);
      var ok=feasible(rest,ts.filter(function(x){return x.id!==t.id;}),assigned,budget);
      assigned.delete(g.id);
      if(ok)return true;
    }
    return false;
  }
  var eligible=targets.filter(function(t){
    if(!permitted(drawer,t,by))return false;
    by.set(drawer.id,t.id);
    var ok=feasible(givers,targets.filter(function(x){return x.id!==t.id;}),by,{left:20000});
    by.delete(drawer.id);
    return ok;
  });
  var cross=eligible.filter(function(t){return t.gender!==drawer.gender;});
  var pool=cross.length?cross:eligible;
  return pool.length?pool[Math.floor(Math.random()*pool.length)]:null;
}
function handle_(p){
  var ss=spreadsheet_(), ds=drawSheet_(ss), rs=rosterSheet_(ss,readDraws_(ds));
  var action=p.action||"get", list=readRoster_(rs), draws=readDraws_(ds);
  if(action==="get" || action==="test")return snapshot_(ds,rs);
  if(action==="admin_snapshot")return privateSnapshot_(ds,rs,p);
  if(action==="verify_draw" || action==="view_snapshot")return ownSnapshot_(ds,rs,p);
  if(action==="admin_login"){
    if(!props_().getProperty("ADMIN_PASSCODE"))return {status:"admin_not_configured",apiVersion:API_VERSION};
    return privateSnapshot_(ds,rs,p);
  }
  if(action==="draw"){
    var d=p.record||p, drawer=list.find(function(s){return s.id===d.drawerId;});
    if(!drawer)return snapshot_(ds,rs,"drawer_missing");
    if(draws.some(function(r){return r.drawerId===drawer.id;}))return snapshot_(ds,rs,"already_drawn");
    if(!/^\d{4}$/.test(String(d.pin)))return {status:"invalid_pin",apiVersion:API_VERSION};
    var target=chooseRecipient_(drawer,list,draws,settings_().allowGoldenMonita);
    if(!target)return snapshot_(ds,rs,"no_valid_match");
    var row=ds.getLastRow()+1;
    ds.getRange(row,9).setNumberFormat("@");
    ds.getRange(row,1,1,9).setValues([[drawer.id,Utilities.formatDate(new Date(),"Asia/Ulaanbaatar","yyyy.MM.dd HH:mm"),drawer.name,drawer.genderLabel,target.id,target.name,target.genderLabel,"Үгүй",String(d.pin)]]);
    syncGoldenFlags_(ds); changed_();
    var saved=readDraws_(ds).find(function(x){return x.drawerId===drawer.id;});
    return snapshot_(ds,rs,"ok",{ownDraw:publicRecord_(saved)});
  }
  if(["add_student","remove_student","reset_one","reset_all","set_settings","set_pass"].indexOf(action)===-1)return {status:"unsupported_action",apiVersion:API_VERSION};
  if(!authorized_(p))return {status:"unauthorized",apiVersion:API_VERSION};
  var req=String(p.requestId||"");
  if(!/^[a-zA-Z0-9_-]{12,100}$/.test(req))return {status:"invalid_request",apiVersion:API_VERSION};
  if(recent_().indexOf(req)!==-1)return privateSnapshot_(ds,rs,p);
  if(action==="add_student"){
    var name=String(p.name||"").trim().replace(/\s+/g," "), id=String(p.id||"");
    if(!name || name.length>100 || !/^[А-Яа-яӨөҮүЁё\-\s]+$/.test(name) || !/^[a-zA-Z0-9_-]{3,100}$/.test(id))return {status:"invalid_student",apiVersion:API_VERSION};
    if(list.some(function(s){return s.id===id || normalize_(s.name)===normalize_(name);}))return snapshot_(ds,rs,"duplicate_student");
    rs.appendRow(rosterRow_(person_(id,name,p.gender,list.length+1)));
  }else if(action==="remove_student"){
    var sid=String(p.id||"");
    // Keep unaffected results and PINs; remove only rows involving this ID.
    if(!list.some(function(s){return s.id===sid;}))return snapshot_(ds,rs,"student_missing");
    deleteMatching_(ds,function(r){return r[0]===sid || r[4]===sid;});
    deleteMatching_(rs,function(r){return r[0]===sid;},5);
    var remaining=readRoster_(rs);
    if(remaining.length)rs.getRange(2,2,remaining.length,1).setValues(remaining.map(function(s){return [s.num];}));
  }else if(action==="reset_one"){
    deleteMatching_(ds,function(r){return r[0]===String(p.drawerId||"");});
  }else if(action==="reset_all"){
    // Preserve roster and headers.
    deleteMatching_(ds,function(r){return !!r[0];});
  }else if(action==="set_settings"){
    if(typeof p.allowGoldenMonita!=="boolean")return {status:"invalid_settings",apiVersion:API_VERSION};
    props_().setProperty("ALLOW_GOLDEN_MONITA",String(p.allowGoldenMonita));
  }else if(action==="set_pass"){
    var pass=String(p.newPasscode||"").trim();
    if(pass.length<8 || pass.length>128)return {status:"invalid_password",apiVersion:API_VERSION};
    props_().setProperty("ADMIN_PASSCODE",pass);
  }
  if(action==="remove_student" || action==="reset_one" || action==="reset_all")syncGoldenFlags_(ds);
  changed_(req); return snapshot_(ds,rs,"ok",{adminDraws:readDraws_(ds)});
}
function locked_(p){
  var lock=LockService.getScriptLock();
  try{lock.waitLock(15000);return json_(handle_(p));}
  catch(e){console.error(e);return json_({status:"server_error",apiVersion:API_VERSION,message:String(e.message||e)});}
  finally{if(lock.hasLock())lock.releaseLock();}
}
function doGet(){return locked_({action:"get"});}
function doPost(e){
  try{return locked_(JSON.parse(e.postData.contents));}
  catch(e){return json_({status:"invalid_request",apiVersion:API_VERSION});}
}
