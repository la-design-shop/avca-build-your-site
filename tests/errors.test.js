import { describe, it, expect, vi, beforeEach } from 'vitest';
import { startErrorReporting } from '../src/errors.js';

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

describe('error reporting', () => {
  let sent; let storage;
  beforeEach(() => { sent = []; storage = mem(); });
  const start = (step = 'colors') => startErrorReporting({ mode: 'phone', getStep: () => step, send: (row) => sent.push(row), storage, target: window });

  it('reports an uncaught error with mode, step and message', () => {
    const stop = start();
    window.dispatchEvent(new ErrorEvent('error', { message: 'x is undefined', filename: 'app.js', lineno: 3 }));
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ kind: 'error', mode: 'phone', step: 'colors', message: 'x is undefined' });
    stop();
  });
  it('reports the same error only once and caps a page at 10 reports', () => {
    const stop = start();
    for (let i = 0; i < 3; i++) window.dispatchEvent(new ErrorEvent('error', { message: 'same' }));
    for (let i = 0; i < 20; i++) window.dispatchEvent(new ErrorEvent('error', { message: `e${i}` }));
    expect(sent.filter((r) => r.message === 'same')).toHaveLength(1);
    expect(sent).toHaveLength(10);
    stop();
  });
  it('trims long fields to what the table accepts', () => {
    const stop = start();
    window.dispatchEvent(new ErrorEvent('error', { message: 'm'.repeat(900) }));
    expect(sent[0].message).toHaveLength(500);
    stop();
  });
  it('reports a crash-reload when the last load never closed cleanly (iPhone tab crash)', () => {
    storage.setItem('avca:alive', JSON.stringify({ step: 'style', session: '11111111-1111-4111-8111-111111111111' }));
    const stop = start('attract');
    expect(sent[0]).toMatchObject({ kind: 'crash-reload', step: 'style' });
    stop();
  });
  it('does not report a crash after a clean page close', () => {
    const stop = start();
    window.dispatchEvent(new Event('pagehide'));
    stop();
    sent = [];
    const stop2 = start('attract');
    expect(sent).toHaveLength(0);
    stop2();
  });
  it('never throws if sending fails', () => {
    const stop = startErrorReporting({ mode: 'booth', getStep: () => 'name', send: () => { throw new Error('offline'); }, storage, target: window });
    expect(() => window.dispatchEvent(new ErrorEvent('error', { message: 'boom' }))).not.toThrow();
    stop();
  });
});
