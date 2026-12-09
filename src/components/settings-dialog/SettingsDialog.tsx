import { Button } from '@headlessui/react';
import { Cog6ToothIcon } from '@heroicons/react/24/solid';
import { clsx } from 'clsx';
import { FC, JSX, lazy, Suspense, useState } from 'react';

// Closed on startup, so it can load after the first paint; keeps backup, license and sync UI out of the startup bundle
const SettingsPanel = lazy(() => import('./SettingsPanel').then(module => ({ default: module.SettingsPanel })));

export const SettingsDialog: FC = (): JSX.Element => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div data-tag="settings">
      <Button
        data-tag="settings__button"
        onClick={() => setIsOpen(true)}
        className={clsx(
          'group relative flex size-7 cursor-pointer items-center justify-center rounded-full',
          'disabled:pointer-events-none',
        )}
        aria-label="Open settings"
        title="Settings"
      >
        <Cog6ToothIcon
          data-tag="settings__icon"
          className={clsx(
            'size-6 transition-all duration-300 ease-out',
            'text-gray-300 group-hover:rotate-45 group-hover:text-white',
            'light:text-slate-600 light:group-hover:text-slate-900',
          )}
        />
      </Button>

      <Suspense fallback={null}>
        <SettingsPanel
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
        />
      </Suspense>
    </div>
  );
};
