import assert from 'node:assert/strict';
import {istPeriod,summarizeActivity,activityCsv,loadActivitySummary} from '../../web/lib/management/activity-summary.mjs';
assert.deepEqual(istPeriod(new Date('2026-11-30T18:30:00Z')),{from:'2026-12-01',through:'2026-12-01'});
const staff=[{user_id:'u1',employee_id:'THH-EMP-0001',full_name:'Test A'},{user_id:'u2',employee_id:'THH-EMP-0002',full_name:'Test B'}];
const period={from:'2026-12-01',through:'2026-12-02'};
const rows=summarizeActivity(staff,[
{kind:'task',assignee:'u1',work_day:'2026-12-01',status:'completed'},
{kind:'task',assignee:'u1',work_day:'2026-12-01',status:'open',due_date:'2026-12-01'},
{kind:'task',assignee:'u1',work_day:'2026-11-30',status:'open'},
{kind:'attendance',owner_id:'u1',work_day:'2026-12-01'},
{kind:'attendance',owner_id:'u1',work_day:'2026-12-01'},
{kind:'report',owner_id:'u2',work_day:'2026-12-02'},
{kind:'report',owner_id:'outside',work_day:'2026-12-01'}
],period);
assert.deepEqual(rows[0],{employeeId:'THH-EMP-0001',name:'Test A',office:null,assigned:2,completed:1,open:1,overdue:1,attendanceDays:1,reportDays:0});
assert.equal(rows[1].reportDays,1);
assert.equal(rows[1].assigned,0);
console.log('activity summary: ok');

const csv=activityCsv([{...rows[0],name:'=1+1',office:'Office, "North"'}],period);
assert.ok(csv.includes(`"'=1+1"`));
assert.ok(csv.includes('"Office, ""North"""'));
assert.ok(csv.includes('"2026-12-01","2026-12-02"'));
assert.deepEqual(await loadActivitySummary(null,'employee'),{connected:false,rows:[]});
assert.deepEqual(await loadActivitySummary(null,'co_founder'),{connected:false,rows:[]});
assert.equal(summarizeActivity(staff,[{kind:'report',owner_id:'u1'}],period)[0].reportDays,0);
console.log('activity export and scope regression: ok');
