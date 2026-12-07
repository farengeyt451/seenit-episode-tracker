import { useSettingsStore } from '@/store';

export const useWinterDecorVisible = (): boolean => useSettingsStore(state => state.isWinterDecorEnabled);
