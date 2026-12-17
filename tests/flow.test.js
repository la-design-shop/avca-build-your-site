import { describe, it, expect, vi } from 'vitest';
import { STEPS, CAMERA, createFlow, getMode } from '../src/flow.js';
import { DEFAULT_DESIGN } from '../src/state.js';

describe('flow', () => {
  it('follows the Nike order: style first, then make it yours', () => {
    expect(STEPS).toEqual(['attract', 'style', 'name', 'colors', 'crest', 'reveal', 'lead', 'done']);
  });
  it('moves from attract to style to name', () => {
    const f = createFlow();
    f.next(); expect(f.step).toBe('style');
    f.next(); expect(f.step).toBe('name');
  });
  it('blocks leaving name while the name is blank', () => {
    const f = createFlow(); f.next(); f.next();
    f.set({ name: '   ' }); f.next();
    expect(f.step).toBe('name');
    f.set({ name: 'A' }); f.next();
    expect(f.step).toBe('colors');
  });
  it('back from colors returns to name', () => {
    const f = createFlow(); f.next(); f.next(); f.set({ name: 'A' }); f.next();
    f.back(); expect(f.step).toBe('name');
  });
  it('reset returns to attract with a fresh design and empty lead', () => {
    const f = createFlow(); f.next(); f.next(); f.set({ name: 'Club', primary: '#111111' }); f.setLead({ email: 'a@b.co' });
    f.reset();
    expect(f.step).toBe('attract');
    expect(f.design).toEqual({ ...DEFAULT_DESIGN });
    expect(f.lead.email).toBe('');
  });
  it('notifies listeners on every change', () => {
    const spy = vi.fn(); const f = createFlow(spy);
    f.next(); f.set({ name: 'Club' });
    expect(spy).toHaveBeenCalledTimes(2);
  });
  it('points the camera at the part being edited', () => {
    expect(CAMERA.name.zone).toBe('hero');
    expect(CAMERA.crest.zone).toBe('nav');
    expect(CAMERA.colors.zone).toBe('page');
    expect(CAMERA.sport).toBeUndefined();
  });
  it('picks booth or phone mode', () => {
    expect(getMode('?mode=booth', 390)).toBe('phone'); // a phone that opens the kiosk link still gets the phone flow
    expect(getMode('', 390)).toBe('phone');
    expect(getMode('', 1920)).toBe('booth');
    expect(getMode('', 1920, '#phone')).toBe('phone');
    expect(getMode('', 390, '#booth')).toBe('phone');
    expect(getMode('?mode=booth', 1080)).toBe('booth');
  });
});
