const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const s=fs.readFileSync(path.join(__dirname,"../script.js"),"utf8");
const segment=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
const c=vm.createContext({COUNTRIES:[{code:"LB",dial:"+961"},{code:"EG",dial:"+20"},{code:"SY",dial:"+963"},{code:"JO",dial:"+962"},{code:"KW",dial:"+965"}]});
vm.runInContext(segment("function normalizeNationalPhone(","const PHONE_HINTS")+segment("function isValidPhone(","function showToast("),c);
const cases=[
["81012345","LB",true],["+961 81 012 345","LB",true],["00961 81 012 345","LB",true],["٨١٠١٢٣٤٥","LB",true],["۸۱۰۱۲۳۴۵","LB",true],
["03123456","LB",true],["70123456","LB",true],["71123456","LB",true],["76123456","LB",true],["78123456","LB",true],["79123456","LB",true],
["25123456","LB",true],["05123456","LB",true],["810123","LB",false],["11111111","LB",false],
["01012345678","EG",true],["0912345678","SY",true],["0791234567","JO",true],["51234567","KW",true]];
for(const [v,code,expected] of cases)assert.equal(c.isValidPhone(v,code),expected,code+" phone format");
assert.equal(c.normalizeNationalPhone("+٩٦١ ٨١ ٠١٢ ٣٤٥","LB"),"81012345");
console.log("PASS "+cases.length+" phone format cases and international Arabic digit normalization");
