import { GitHubIcon, LinkedInIcon, SeenItButton, SeenitInput } from '@/components/ui';
import { TVMAZE_URL } from '@/constants';
import { SyncStatus } from '@/enums';
import { useBackup } from '@/hooks';
import { useLicenseStore, useSeriesStore, useSettingsStore, useSyncStore } from '@/store';
import { Nullable } from '@/utility-types';
import { formatRelativeTime } from '@/utils/time.utils';
import { Button, Dialog, DialogPanel, DialogTitle, Field, Label, Switch } from '@headlessui/react';
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ArrowUpRightIcon,
  ArrowUpTrayIcon,
  BackspaceIcon,
  CheckCircleIcon,
  CheckIcon,
  ExclamationCircleIcon,
  InformationCircleIcon,
  LockClosedIcon,
  XMarkIcon,
} from '@heroicons/react/16/solid';
import { clsx } from 'clsx';
import { ChangeEvent, FC, JSX, ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/shallow';

type Tone = 'muted' | 'success' | 'error';
type ActionButtonState = 'default' | 'loading' | 'success' | 'error' | 'locked';

const EXTENSION_VERSION = chrome.runtime.getManifest().version;
const GITHUB_PROFILE_URL = 'https://github.com/farengeyt451';
const LINKEDIN_PROFILE_URL = 'https://www.linkedin.com/in/alexander-kislov';
const CC_BY_SA_URL = 'https://creativecommons.org/licenses/by-sa/4.0/';

const SECTION_TITLE_CLASS = 'light:text-slate-700 mb-2.5 cursor-default text-sm font-medium text-gray-300';

const CARD_CLASS = 'light:bg-white light:shadow-sm rounded-xl bg-gray-900/50';

const TONE_TEXT_CLASS: Record<Tone, string> = {
  muted: 'light:text-slate-600 text-gray-400',
  success: 'light:text-green-700 text-green-400',
  error: 'light:text-red-600 text-red-400',
};

const ACTION_BUTTON_BASE_CLASS = clsx(
  'flex h-9 w-full items-center justify-center gap-2 rounded-[0.625rem] border px-3',
  'text-sm font-medium transition-colors duration-150 ease-out',
  'focus:outline-none data-focus:ring-2 data-focus:ring-gold-300/60',
);

const ACTION_BUTTON_STATE_CLASS: Record<ActionButtonState, string> = {
  default: clsx(
    'cursor-pointer border-transparent bg-gray-700 text-gray-200 hover:bg-gray-600',
    'light:bg-white light:text-slate-800 light:border-slate-300 light:hover:bg-slate-200',
  ),
  loading: clsx(
    'pointer-events-none border-transparent bg-gray-700/70 text-gray-400',
    'light:bg-white/70 light:text-slate-500 light:border-slate-300',
  ),
  success: clsx(
    'pointer-events-none border-green-400/35 bg-green-400/12 text-green-400',
    'light:border-green-600/40 light:bg-green-600/10 light:text-green-700',
  ),
  error: clsx(
    'cursor-pointer border-red-400/35 bg-red-400/10 text-red-300 hover:bg-red-400/20',
    'light:border-red-600/40 light:bg-red-600/10 light:text-red-700 light:hover:bg-red-600/15',
  ),
  locked: clsx(
    'pointer-events-none border-transparent bg-gray-700/45 text-gray-500',
    'light:bg-white/60 light:text-slate-400 light:border-slate-200',
  ),
};

const ICON_BUTTON_CLASS = clsx(
  'flex size-7 shrink-0 items-center justify-center rounded-lg',
  'bg-gray-700 text-gray-300 transition-colors duration-150 ease-out',
  'light:bg-slate-100 light:text-slate-700',
  'cursor-pointer hover:bg-gray-600 hover:text-white light:hover:bg-slate-200 light:hover:text-slate-900',
  'disabled:pointer-events-none disabled:opacity-60',
  'focus:outline-none data-focus:ring-2 data-focus:ring-gold-300/60',
);

const Spinner: FC<{ className?: string }> = ({ className }) => (
  <span
    role="status"
    aria-label="Loading"
    className={clsx(
      'border-gold-300/25 border-t-gold-300 light:border-amber-600/25 light:border-t-amber-600',
      'inline-block shrink-0 animate-spin rounded-full border-2',
      className,
    )}
  />
);

const ToneIcon: FC<{ tone: Tone; locked?: boolean }> = ({ tone, locked = false }) => {
  const className = 'size-3.5 shrink-0';

  if (locked) return <LockClosedIcon className={className} />;
  if (tone === 'success') return <CheckCircleIcon className={className} />;
  if (tone === 'error') return <ExclamationCircleIcon className={className} />;

  return <InformationCircleIcon className={className} />;
};

interface StatusLineProps {
  tone: Tone;
  children: ReactNode;
  showIcon?: boolean;
  locked?: boolean;
  dataTag?: string;
}

const StatusLine: FC<StatusLineProps> = ({ tone, children, showIcon = false, locked = false, dataTag }) => (
  <p
    data-tag={dataTag}
    role={tone === 'error' ? 'alert' : undefined}
    className={clsx('flex min-w-0 items-center gap-1.5 text-xs', TONE_TEXT_CLASS[tone])}
  >
    {showIcon && (
      <ToneIcon
        tone={tone}
        locked={locked}
      />
    )}
    <span className="truncate">{children}</span>
  </p>
);

interface SettingsToggleProps {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onChange: (checked: boolean) => void;
  dataTag?: string;
}

const SettingsToggle: FC<SettingsToggleProps> = ({ checked, disabled = false, label, onChange, dataTag }) => (
  <Switch
    data-tag={dataTag}
    checked={checked}
    disabled={disabled}
    onChange={onChange}
    aria-label={label}
    className={clsx(
      'group relative inline-flex h-5 w-11 shrink-0 cursor-pointer items-center rounded-full',
      'light:bg-slate-300 bg-gray-700 transition-colors duration-200 ease-out',
      'data-checked:bg-gold-300 light:data-checked:bg-amber-600',
      'data-disabled:cursor-default data-disabled:opacity-70',
      'data-focus:ring-gold-300/60 focus:outline-none data-focus:ring-2',
    )}
  >
    <span
      className={clsx(
        'light:bg-white size-4 translate-x-0.5 rounded-full bg-gray-400 shadow-sm',
        'transition-transform duration-200 ease-out',
        'group-data-checked:light:bg-white group-data-checked:translate-x-6.5 group-data-checked:bg-gray-900',
      )}
    />
  </Switch>
);

interface SettingsRowProps {
  title: string;
  status: ReactNode;
  children: ReactNode;
  dataTag?: string;
}

const SettingsRow: FC<SettingsRowProps> = ({ title, status, children, dataTag }) => (
  <Field
    data-tag={dataTag}
    className={clsx(CARD_CLASS, 'flex min-h-15 items-center justify-between gap-3 px-4 py-3')}
  >
    <div className="flex min-w-0 flex-col gap-1">
      <Label className="light:text-slate-900 cursor-default text-sm font-medium text-gray-200">{title}</Label>
      {status}
    </div>
    <div className="flex shrink-0 items-center gap-2.5">{children}</div>
  </Field>
);

const ExternalLink: FC<{ href: string; className?: string; children: ReactNode; dataTag?: string }> = ({
  href,
  className,
  children,
  dataTag,
}) => (
  <a
    data-tag={dataTag}
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={clsx('inline-flex items-center gap-0.5 hover:underline', className)}
  >
    {children}
    <ArrowUpRightIcon
      aria-hidden="true"
      className="size-3.5 shrink-0"
    />
  </a>
);

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsPanel: FC<SettingsPanelProps> = ({ isOpen, onClose }): JSX.Element => {
  const [licenseKey, setLicenseKey] = useState<string>('');
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  const abortControllerRef = useRef<Nullable<AbortController>>(null);

  const {
    exportData,
    importData,
    isImporting,
    importErrorMessage,
    exportErrorMessage,
    isImportSuccess,
    clearImportErrorMessage,
    clearImportSuccessMessage,
  } = useBackup();

  const activeSeriesId = useSeriesStore(state => state.activeSeriesId);
  const { isWinterDecorEnabled, setWinterDecorEnabled } = useSettingsStore(
    useShallow(state => ({
      isWinterDecorEnabled: state.isWinterDecorEnabled,
      setWinterDecorEnabled: state.setWinterDecorEnabled,
    })),
  );

  const { syncStatus, isConnected, lastSyncedAt, syncError, connect, disconnect, syncNow, clearSyncError } =
    useSyncStore(
      useShallow(state => ({
        syncStatus: state.status,
        isConnected: state.isConnected,
        lastSyncedAt: state.lastSyncedAt,
        syncError: state.error,
        connect: state.connect,
        disconnect: state.disconnect,
        syncNow: state.syncNow,
        clearSyncError: state.clearError,
      })),
    );

  const {
    isLicenseActivating,
    isLicenseActivated,
    activateLicenseErrorMessage,
    activateLicense,
    clearLicenseActivationState,
  } = useLicenseStore(
    useShallow(state => ({
      isLicenseActivating: state.isLicenseActivating,
      isLicenseActivated: state.isLicenseActivated,
      activateLicenseErrorMessage: state.activateLicenseErrorMessage,
      activateLicense: state.activateLicense,
      clearLicenseActivationState: state.clearLicenseActivationState,
    })),
  );

  const [wasOpen, setWasOpen] = useState(isOpen);

  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setLicenseKey('');
  }

  // Layout effect so stale errors from the previous session are cleared before the dialog paints
  useLayoutEffect(() => {
    if (!isOpen) return;

    clearImportErrorMessage();
    clearImportSuccessMessage();
    clearSyncError();
    clearLicenseActivationState();
    // Must only reset on open; the useBackup clearers are not memoized
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const isSyncing = syncStatus === SyncStatus.Syncing;
  const isSyncError = syncStatus === SyncStatus.Error;
  // Connect flips isConnected only after it succeeds, so the toggle stays off until then
  const isConnecting = isSyncing && !isConnected;
  const isSyncConnected = isConnected && !isDisconnecting;

  const getSyncStatusLine = (): { tone: Tone; text: string; showIcon: boolean } => {
    if (isConnecting) return { tone: 'muted', text: 'Connecting to Google Drive…', showIcon: false };
    if (isDisconnecting) return { tone: 'muted', text: 'Turning off sync…', showIcon: false };
    if (isSyncing) return { tone: 'muted', text: 'Syncing with Google Drive…', showIcon: false };
    if (isSyncError) {
      return {
        tone: 'error',
        text: isConnected && syncError ? syncError : 'Couldn’t connect. Please try again',
        showIcon: true,
      };
    }
    if (isConnected) {
      const relative = lastSyncedAt ? formatRelativeTime(lastSyncedAt) : null;
      const text = !lastSyncedAt ? 'Never synced' : relative ? `Last synced ${relative}` : 'Synced recently';

      return { tone: 'success', text, showIcon: true };
    }
    return { tone: 'muted', text: 'Off · Back up to Google Drive', showIcon: false };
  };

  const getExportState = (): ActionButtonState => {
    if (!isLicenseActivated || !activeSeriesId) return 'locked';
    return 'default';
  };

  const getImportState = (): ActionButtonState => {
    if (!isLicenseActivated) return 'locked';
    if (isImporting) return 'loading';
    if (importErrorMessage) return 'error';
    if (isImportSuccess) return 'success';
    return 'default';
  };

  const getDataHelper = (): Nullable<{ tone: Tone; text: string; locked?: boolean }> => {
    if (!isLicenseActivated) {
      return { tone: 'muted', text: 'Activate a license to export and import data', locked: true };
    }
    if (importErrorMessage) return { tone: 'error', text: importErrorMessage };
    if (exportErrorMessage) return { tone: 'error', text: exportErrorMessage };
    if (isImportSuccess) return { tone: 'success', text: 'Backup restored successfully' };
    if (!activeSeriesId) return { tone: 'muted', text: 'Add a series to export your data' };
    return null;
  };

  const handleSyncToggle = async (checked: boolean) => {
    if (checked) {
      connect();
      return;
    }

    setIsDisconnecting(true);

    try {
      await disconnect();
    } finally {
      setIsDisconnecting(false);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setLicenseKey(event.target.value);
  };

  const handleLicenseInputClear = () => {
    setLicenseKey('');
    clearLicenseActivationState();
  };

  const handleLicenseSubmission = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    activateLicense(licenseKey, controller.signal);
  };

  const syncLine = getSyncStatusLine();
  const exportState = getExportState();
  const importState = getImportState();
  const dataHelper = getDataHelper();

  const renderImportContent = (): ReactNode => {
    switch (importState) {
      case 'locked':
        return (
          <>
            <LockClosedIcon className="size-4 shrink-0" /> Import data
          </>
        );
      case 'loading':
        return (
          <>
            <Spinner className="size-4" /> Restoring…
          </>
        );
      case 'success':
        return (
          <>
            <CheckIcon className="size-4 shrink-0" /> Imported
          </>
        );
      case 'error':
        return (
          <>
            <ExclamationCircleIcon className="size-4 shrink-0" /> Retry import
          </>
        );
      default:
        return (
          <>
            <ArrowUpTrayIcon className="light:text-slate-500 size-4 shrink-0 text-gray-300" /> Import data
          </>
        );
    }
  };

  return (
    <Dialog
      data-tag="settings__dialog"
      open={isOpen}
      as="div"
      className={clsx(
        'absolute inset-0 z-30 focus:outline-none',
        'bg-black/30 transition-opacity duration-300 ease-out',
        isOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
      onClose={onClose}
    >
      <div
        data-tag="settings__content"
        className="relative top-[50%] left-[50%] z-50 flex w-100 max-w-[calc(100%-2rem)] -translate-x-2/4 -translate-y-2/4 items-center justify-center"
      >
        <DialogPanel
          transition
          className={clsx(
            'relative w-full rounded-2xl border p-6 shadow-xl',
            'border-gray-700 bg-gray-800',
            'light:bg-slate-100 light:border-slate-300',
            'duration-300 ease-out data-closed:transform-[scale(95%)] data-closed:opacity-0',
            'max-h-[calc(var(--spacing-extension-height)-2rem)] scrollbar-thin overflow-x-hidden overflow-y-auto',
          )}
        >
          {/* Decorative glow */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
            <div
              className={clsx(
                'absolute -top-16 -right-30 size-45 rounded-full blur-3xl',
                'from-gold-300/20 to-gold-500/5 bg-linear-to-br',
                'light:from-amber-400/20 light:to-amber-600/5',
              )}
            />
          </div>

          {/* Content */}
          <div className="relative z-10">
            {/* Header */}
            <div
              data-tag="settings__header"
              className="flex items-center justify-between"
            >
              <DialogTitle
                as="h3"
                className="light:text-slate-900 cursor-default text-xl font-semibold text-gray-100"
              >
                Settings & Preferences
              </DialogTitle>
              <Button
                onClick={onClose}
                className={clsx(
                  'inline-flex size-8 items-center justify-center rounded-lg',
                  'cursor-pointer bg-transparent text-gray-400',
                  'transition-colors duration-150 ease-out',
                  'data-hover:bg-gray-700 data-hover:text-white',
                  'light:text-slate-600 light:data-hover:bg-slate-200 light:data-hover:text-slate-900',
                )}
                aria-label="Close settings"
              >
                <XMarkIcon className="size-5" />
              </Button>
            </div>

            <div
              data-tag="settings__sections"
              className="mt-6 flex flex-col gap-6"
            >
              {/* License Key */}
              {!isLicenseActivated && (
                <section data-tag="settings__license-key">
                  <h4 className={SECTION_TITLE_CLASS}>License key</h4>

                  <div className="flex justify-between gap-2">
                    <Field
                      data-tag="settings__license-field"
                      className="relative w-full"
                    >
                      <SeenitInput
                        data-tag="settings__license-input"
                        type="text"
                        placeholder="Enter License Key"
                        aria-label="License key"
                        value={licenseKey}
                        onChange={handleInputChange}
                      />

                      {licenseKey && !isLicenseActivating && (
                        <Button
                          data-tag="settings__license-clear"
                          type="button"
                          className={clsx(
                            'absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer',
                            'text-gray-300 hover:text-gray-200',
                            'light:text-slate-600 light:hover:text-slate-900',
                          )}
                          onClick={handleLicenseInputClear}
                        >
                          <BackspaceIcon className="size-4" />
                          <span className="sr-only">Clear input</span>
                        </Button>
                      )}

                      {isLicenseActivating && (
                        <Spinner className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2" />
                      )}
                    </Field>

                    <SeenItButton
                      data-tag="settings__license-submit"
                      disabled={!licenseKey || isLicenseActivating}
                      colorType="primary"
                      size="small"
                      onClick={handleLicenseSubmission}
                    >
                      Submit
                    </SeenItButton>
                  </div>

                  {activateLicenseErrorMessage && (
                    <div className="mt-2">
                      <StatusLine
                        tone="error"
                        showIcon
                      >
                        {activateLicenseErrorMessage}
                      </StatusLine>
                    </div>
                  )}
                </section>
              )}

              {/* Cloud Sync */}
              <section data-tag="settings__cloud-sync">
                <h4 className={SECTION_TITLE_CLASS}>Cloud Sync</h4>
                <SettingsRow
                  dataTag="settings__cloud-sync-row"
                  title="Sync across devices"
                  status={
                    <StatusLine
                      dataTag="settings__cloud-sync-status"
                      tone={syncLine.tone}
                      showIcon={syncLine.showIcon}
                    >
                      {syncLine.text}
                    </StatusLine>
                  }
                >
                  <div className="flex size-7 shrink-0 items-center justify-center">
                    {isSyncConnected ? (
                      <Button
                        data-tag="settings__cloud-sync-now"
                        className={ICON_BUTTON_CLASS}
                        disabled={isSyncing}
                        onClick={syncNow}
                        aria-label="Sync now"
                        title="Sync now"
                      >
                        {isSyncing ? <Spinner className="size-3.5" /> : <ArrowPathIcon className="size-3.5" />}
                      </Button>
                    ) : isConnecting || isDisconnecting ? (
                      <Spinner className="size-3.5" />
                    ) : null}
                  </div>
                  <SettingsToggle
                    dataTag="settings__cloud-sync-toggle"
                    label="Sync across devices"
                    checked={isSyncConnected}
                    disabled={isSyncing || isDisconnecting}
                    onChange={handleSyncToggle}
                  />
                </SettingsRow>
              </section>

              {/* Data Management */}
              <section data-tag="settings__data-management">
                <h4 className={SECTION_TITLE_CLASS}>Data Management</h4>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    data-tag="settings__data-export"
                    onClick={exportData}
                    disabled={exportState === 'locked'}
                    className={clsx(ACTION_BUTTON_BASE_CLASS, ACTION_BUTTON_STATE_CLASS[exportState])}
                  >
                    {!isLicenseActivated ? (
                      <LockClosedIcon className="size-4 shrink-0" />
                    ) : (
                      <ArrowDownTrayIcon
                        className={clsx(
                          'size-4 shrink-0',
                          exportState === 'default' && 'light:text-slate-500 text-gray-300',
                        )}
                      />
                    )}
                    Export data
                  </Button>

                  <Button
                    data-tag="settings__data-import"
                    onClick={importData}
                    disabled={importState === 'locked' || importState === 'loading' || importState === 'success'}
                    className={clsx(ACTION_BUTTON_BASE_CLASS, ACTION_BUTTON_STATE_CLASS[importState])}
                  >
                    {renderImportContent()}
                  </Button>
                </div>

                {dataHelper && (
                  <div className="mt-2.5">
                    <StatusLine
                      dataTag="settings__data-helper"
                      tone={dataHelper.tone}
                      locked={dataHelper.locked}
                      showIcon
                    >
                      {dataHelper.text}
                    </StatusLine>
                  </div>
                )}
              </section>

              {/* Appearance */}
              <section data-tag="settings__appearance">
                <h4 className={SECTION_TITLE_CLASS}>Appearance</h4>
                <SettingsRow
                  dataTag="settings__winter-decor"
                  title="Winter decorations"
                  status={<StatusLine tone="muted">Snowfall & fairy lights in the header</StatusLine>}
                >
                  <SettingsToggle
                    dataTag="settings__winter-decor-switch"
                    label="Winter decorations"
                    checked={isWinterDecorEnabled}
                    onChange={setWinterDecorEnabled}
                  />
                </SettingsRow>
              </section>

              {/* Author */}
              <section data-tag="settings__author">
                <h4 className={SECTION_TITLE_CLASS}>Made by</h4>
                <div className={clsx(CARD_CLASS, 'flex items-center gap-3 px-4 py-3')}>
                  <span
                    aria-hidden="true"
                    className={clsx(
                      'flex size-10 shrink-0 cursor-default items-center justify-center rounded-full text-sm font-semibold',
                      'from-gold-300/25 to-gold-500/10 text-gold-300 ring-gold-300/40 bg-linear-to-br ring-1',
                      'light:from-amber-400/25 light:to-amber-600/10 light:text-amber-700 light:ring-amber-600/40',
                    )}
                  >
                    AK
                  </span>

                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="light:text-slate-900 cursor-default truncate text-sm font-medium text-gray-200">
                      Alexander Kislov
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <a
                      data-tag="settings__link-github"
                      href={GITHUB_PROFILE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      title="GitHub"
                      className={ICON_BUTTON_CLASS}
                    >
                      <GitHubIcon className="size-4" />
                    </a>
                    <a
                      data-tag="settings__link-linkedin"
                      href={LINKEDIN_PROFILE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      title="LinkedIn"
                      className={ICON_BUTTON_CLASS}
                    >
                      <LinkedInIcon className="size-4 text-sky-500" />
                    </a>
                  </div>
                </div>
              </section>

              {/* About */}
              <section data-tag="settings__about">
                <h4 className={SECTION_TITLE_CLASS}>About</h4>
                <div
                  className={clsx(
                    CARD_CLASS,
                    'border-gold-300/25 light:border-amber-600/30 flex flex-col gap-1.5 border px-4 py-4',
                  )}
                >
                  <p className="light:text-slate-800 cursor-default text-sm font-medium text-gray-300">
                    Data provided by{' '}
                    <ExternalLink
                      dataTag="settings__link-tvmaze"
                      href={TVMAZE_URL}
                      className="light:text-amber-700 text-gold-300"
                    >
                      TVmaze
                    </ExternalLink>
                  </p>
                  <p className="light:text-slate-600 cursor-default text-xs text-gray-400">
                    Show info & images:{' '}
                    <ExternalLink
                      dataTag="settings__link-license"
                      href={CC_BY_SA_URL}
                      className="light:text-slate-800 text-gray-300"
                    >
                      CC BY-SA 4.0
                    </ExternalLink>
                  </p>
                  <p
                    data-tag="settings__version"
                    className="light:text-slate-600 mt-1.5 cursor-default text-xs text-gray-400 tabular-nums"
                  >
                    Seenit v{EXTENSION_VERSION}
                  </p>
                </div>
              </section>
            </div>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
};
