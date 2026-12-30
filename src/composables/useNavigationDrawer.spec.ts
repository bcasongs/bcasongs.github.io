import { describe, it, expect, beforeEach } from 'vitest';
import { useNavigationDrawer } from './useNavigationDrawer';

describe('useNavigationDrawer', () => {
  beforeEach(() => {
    const { closeDrawer } = useNavigationDrawer();
    closeDrawer();
  });

  it('opens, closes, and toggles shared drawer state', () => {
    const { isDrawerOpen, openDrawer, closeDrawer, toggleDrawer } = useNavigationDrawer();

    expect(isDrawerOpen.value).toBe(false);

    openDrawer();
    expect(isDrawerOpen.value).toBe(true);

    closeDrawer();
    expect(isDrawerOpen.value).toBe(false);

    toggleDrawer();
    expect(isDrawerOpen.value).toBe(true);

    toggleDrawer();
    expect(isDrawerOpen.value).toBe(false);
  });
});
