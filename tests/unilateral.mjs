import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
const source=fs.readFileSync('public/journey.js','utf8');
const {countries,check}=vm.runInNewContext(source.slice(0,source.indexOf('const transitCountrySelect'))+';({countries:unilateralCountries,check:unilateralListResult})');
assert.equal(countries.length,50);assert.equal(new Set(countries).size,50);
for(const name of ['France','Canada','United Kingdom','Russia','Brunei','Saudi Arabia'])assert(countries.includes(name));
for(const name of ['United States','Mexico','Singapore','Vietnam'])assert(!countries.includes(name));
assert.match(check('Canada','ordinary','2026-12-31'),/not beyond/);
assert.match(check('Canada','ordinary','2027-01-01'),/after that reviewed policy end date/);
assert.match(check('Russia','ordinary','2027-12-31'),/not beyond/);
assert.match(check('Russia','ordinary','2028-01-01'),/after that reviewed policy end date/);
assert.match(check('Brunei','ordinary','2028-01-01'),/no fixed policy end date/);
assert.match(check('Brunei','ordinary','2028-01-01'),/not a permanent guarantee/);
for(const date of ['', '2026-02-30','invalid'])assert.match(check('Canada','ordinary',date),/valid intended entry date/);
assert.match(check('Canada','ordinary','2026-02-16'),/historical applicability has not been checked/);
assert.match(check('Canada','other','2026-12-01'),/does not establish eligibility for your other/);
assert.match(check('United States','ordinary','2026-12-01'),/does not establish a visa requirement/);
assert.match(check('','ordinary','2026-12-01'),/Choose a passport-issuing/);
for(const result of [check('Canada','ordinary','2026-12-01'),check('Russia','ordinary','2028-01-01'),check('Brunei','ordinary','2028-01-01'),check('United States','ordinary','2026-12-01')]){
 assert.match(result,/Medical-care and patient-companion purposes require separate confirmation/);
 assert.match(result,/no entry approval/);assert.match(result,/bilateral, transit and Hainan policies are separate/);
}
console.log('PASS: unilateral list separation, policy expiry boundaries, invalid/historical dates and no medical-purpose or individual-admission approval. Local logic only.');
