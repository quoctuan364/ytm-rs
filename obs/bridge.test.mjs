import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { makeWriter, overlayText } from './bridge.mjs';

test('Đổi bài, tạm dừng, thiếu nghệ sĩ và hàng đợi trống', () => {
  const song = { title: 'Đi về nhà', artist: 'Đen', playing: true };
  assert.equal(overlayText(song), 'Đi về nhà — Đen');
  assert.equal(overlayText({ ...song, playing: false }), 'Tạm dừng · Đi về nhà — Đen');
  assert.equal(overlayText({ ...song, artist: null }), 'Đi về nhà');
  assert.equal(overlayText({ title: '' }), '');
});

test('OBS đọc được UTF-8 và thay đổi vị trí phát không ghi lại tệp', t => {
  const dir = mkdtempSync(join(tmpdir(), 'ytm-obs-test-'));
  t.after(() => rmSync(dir, { recursive: true }));
  const file = join(dir, 'overlay.txt');
  const write = makeWriter(file);
  write('Đêm');
  const original = statSync(file, { bigint: true });
  write('Đêm');
  assert.equal(statSync(file, { bigint: true }).ino, original.ino);
  assert.equal(readFileSync(file, 'utf8'), 'Đêm');
  write('');
  assert.equal(readFileSync(file, 'utf8'), '');
});
