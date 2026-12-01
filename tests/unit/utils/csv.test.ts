import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { escapeCsvField } from '@/utils/csv.ts';
import { escapeCsvField as planEscape } from '@/utils/applicationPlan/csv.ts';
import { escapeCsvCell as creditEscape } from '@/utils/creditMatch/csv.ts';

describe('escapeCsvField', () => {
  it('leaves plain text unchanged and quotes commas, quotes and line breaks', () => {
    assert.equal(escapeCsvField('TUM Informatics'), 'TUM Informatics');
    assert.equal(escapeCsvField('A, "B"\r\nC'), '"A, ""B""\r\nC"');
  });

  it('neutralises ASCII, control-prefixed and fullwidth spreadsheet formula prefixes', () => {
    assert.equal(escapeCsvField('=SUM(A1:A2)'), "'=SUM(A1:A2)");
    assert.equal(escapeCsvField('+1+1'), "'+1+1");
    assert.equal(escapeCsvField('-cmd'), "'-cmd");
    assert.equal(escapeCsvField('@HYPERLINK'), "'@HYPERLINK");
    assert.equal(escapeCsvField('\t=1+1'), "'\t=1+1");
    assert.equal(escapeCsvField('  ＝SUM(A1)'), "'  ＝SUM(A1)");
    assert.equal(escapeCsvField('=1,"2"'), '"\'=1,""2"""');
  });

  it('is shared by applicationPlan and creditMatch CSV exporters', () => {
    assert.equal(planEscape, escapeCsvField);
    assert.equal(creditEscape, escapeCsvField);
  });
});
