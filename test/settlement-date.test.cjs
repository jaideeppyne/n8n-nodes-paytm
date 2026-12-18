const assert = require('node:assert/strict');
const { test } = require('node:test');
const { toYyyyMmDdIst } = require('../dist/nodes/Paytm/utils/dateParamUtils.js');
const { dateToIsoStart, dateToIsoEnd } = require('../dist/nodes/Paytm/utils/settlementUtil.js');

test('settlement reports use the IST day, independent of the worker timezone', () => {
	const before = process.env.TZ;
	try {
		for (const timezone of ['UTC', 'America/Los_Angeles', 'Asia/Kolkata', 'Pacific/Auckland']) {
			process.env.TZ = timezone;
			const from = toYyyyMmDdIst('2026-07-24T00:15:00+05:30');
			const to = toYyyyMmDdIst('2026-07-24T17:50:00Z');
			assert.equal(dateToIsoStart(from), '2026-07-24T00:00:00+05:30', timezone);
			assert.equal(dateToIsoEnd(to), '2026-07-24T23:59:59+05:30', timezone);
		}
	} finally {
		if (before === undefined) delete process.env.TZ;
		else process.env.TZ = before;
	}
});

test('settlement days preserve unzoned dates and convert explicit instants', () => {
	assert.equal(toYyyyMmDdIst('2028-02-29'), '2028-02-29');
	assert.equal(toYyyyMmDdIst('2026-07-24T23:55'), '2026-07-24');
	assert.equal(toYyyyMmDdIst('2026-07-23T18:30:00Z'), '2026-07-24');
	assert.equal(toYyyyMmDdIst(new Date('2026-07-23T18:30:00Z')), '2026-07-24');
	assert.equal(toYyyyMmDdIst(Date.parse('2026-07-23T18:30:00Z')), '2026-07-24');
	assert.equal(toYyyyMmDdIst({ toISO: () => '2026-07-23T18:30:00Z' }), '2026-07-24');
	assert.equal(toYyyyMmDdIst({ date: '2026-07-24', time: '23:55' }), '2026-07-24');
});

test('malformed settlement dates are rejected', () => {
	for (const value of [
		'',
		'not a date',
		'2026-02-29',
		'2028-02-30T12:00:00Z',
		'2026-07-24T24:00',
		null,
	]) {
		assert.equal(toYyyyMmDdIst(value), '');
	}
});
