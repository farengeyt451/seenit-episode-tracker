import { Filter } from '@/components/filter';
import { Search } from '@/components/search';
import { SearchResults } from '@/components/search-results';
import { SeriesList } from '@/components/series-list';
import { SidebarModeSwitch } from '@/components/sidebar-mode-switch';
import { ErrorTVIcon, InfoSearchBlock, LockWrapper, SeenItButton } from '@/components/ui';
import { KeyboardKey } from '@/enums';
import { useKeyDown } from '@/hooks';
import { useFilterStore, useSearchStore, useSeriesStore, useSidebarStore } from '@/store';
import { Nullable } from '@/utility-types';
import { Button, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/solid';
import { clsx } from 'clsx';
import { FC, JSX, useEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/shallow';
import { SidebarFavoritesToggle } from './SidebarFavoritesToggle';

export const Sidebar: FC = (): JSX.Element => {
  const { isSidebarOpen, setSidebarOpenState, isFilterByFavorite, toggleFilterByFavorite } = useSidebarStore(
    useShallow(state => ({
      isSidebarOpen: state.isSidebarOpen,
      setSidebarOpenState: state.setSidebarOpenState,
      isFilterByFavorite: state.isFilterByFavorite,
      toggleFilterByFavorite: state.toggleFilterByFavorite,
    })),
  );

  const { activeSeriesId, setActiveSeriesId, seriesData, fetchSeries, fetchSeriesError, clearErrorState } =
    useSeriesStore(
      useShallow(state => ({
        activeSeriesId: state.activeSeriesId,
        setActiveSeriesId: state.setActiveSeriesId,
        seriesData: state.seriesData,
        fetchSeries: state.fetchSeries,
        fetchSeriesError: state.error,
        clearErrorState: state.clearErrorState,
      })),
    );

  const clearSearch = useSearchStore(state => state.clearSearch);
  const clearFilterQuery = useFilterStore(state => state.clearFilterQuery);

  const [isSearchMode, setIsSearchMode] = useState<boolean>(false);
  const abortControllerRef = useRef<Nullable<AbortController>>(null);

  const showSearchMode = isSearchMode || (isSidebarOpen && !seriesData?.length);

  const handleSearchItemClick = (id: number) => {
    fetchSeriesData(id);
  };

  const closeSidebar = () => {
    setSidebarOpenState(false);
  };

  const handleSearchModeChange = (isSearchMode: boolean) => {
    setIsSearchMode(isSearchMode);
    clearSearch();
    clearFilterQuery();
  };

  const handleTryAgain = () => {
    clearSearch();
    clearErrorState();
  };

  const fetchSeriesData = async (id: number) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    await fetchSeries(id, controller.signal);

    const hasError = useSeriesStore.getState().error;

    if (hasError) return;

    if (!activeSeriesId) {
      setActiveSeriesId(id);
    }

    setIsSearchMode(false);
  };

  useKeyDown(KeyboardKey.Escape, closeSidebar);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return (
    <div data-tag="sidebar">
      {/* Overlay */}
      <div
        data-tag="sidebar__overlay"
        className={clsx(
          'light:bg-slate-900/20 absolute inset-0 z-10 bg-black/30 transition-opacity duration-300 ease-out',
          isSidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={closeSidebar}
      />

      {/* Sidebar */}
      <div
        id="drawer-navigation"
        aria-labelledby="drawer-navigation-label"
        data-tag="sidebar__container"
        className={clsx(
          'w-sidebar-width absolute top-0 left-0 h-full',
          'scrollbar-gutter-both-edges z-20 scrollbar-thin overflow-x-hidden overflow-y-auto',
          'transition-transform duration-200 ease-out',
          'light:bg-slate-200 light:border-r light:border-slate-200 bg-gray-800',

          isSidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        tabIndex={isSidebarOpen ? 0 : -1}
        inert={!isSidebarOpen}
      >
        {/* Sticky Header */}
        <div
          data-tag="sidebar__header"
          className={clsx(
            'h-height-header sticky top-0',
            'flex items-center justify-between',
            'z-30',
            'light:bg-slate-200 bg-gray-800 py-3 pr-1.5 pl-3',
            'light:after:bg-slate-500/60 after:w-sidebar-width after:absolute after:bottom-0 after:-left-2.5 after:z-30 after:h-0.5 after:bg-gray-700',
          )}
        >
          {/* Decorative glow */}
          <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div
              className={clsx(
                'absolute -top-16 -right-30 size-45 rounded-full blur-3xl',
                'from-gold-300/20 to-gold-500/5 bg-linear-to-br',
                'light:from-amber-400/20 light:to-amber-600/5',
              )}
            />
          </div>

          <div
            data-tag="sidebar__add-series"
            className="flex items-center gap-0.5"
          >
            <div className="relative h-lh w-10">
              <Transition
                show={!showSearchMode}
                enter="transition-all duration-500"
                enterFrom="opacity-0 translate-x-4 scale-95"
                enterTo="opacity-100 translate-x-0 scale-100"
                leave="transition-all duration-300"
                leaveFrom="opacity-100 translate-x-0 scale-100"
                leaveTo="opacity-0 -translate-x-4 scale-95"
              >
                <div
                  className={clsx(
                    'cursor-default font-semibold tracking-wide uppercase',
                    'absolute top-0 left-0',
                    'transform-gpu',
                    'bg-clip-text text-transparent',
                    'from-gold-100 to-gold-500 bg-linear-to-r',
                    'ease-[cubic-bezier(0.68,-0.6,0.32,1.6)]',
                    'light:from-purple-500 light:to-pink-700',
                  )}
                >
                  &lsaquo;My&rsaquo;
                </div>
              </Transition>

              <Transition
                show={showSearchMode}
                enter="transition-all duration-500"
                enterFrom="opacity-0 translate-x-4 scale-95"
                enterTo="opacity-100 translate-x-0 scale-100"
                leave="transition-all duration-300"
                leaveFrom="opacity-100 translate-x-0 scale-100"
                leaveTo="opacity-0 -translate-x-4 scale-95"
              >
                <div
                  className={clsx(
                    'cursor-default font-semibold uppercase',
                    'absolute top-0 left-0',
                    'transform-gpu',
                    'bg-clip-text text-transparent',
                    'bg-linear-to-r from-blue-300 to-blue-400',
                    'ease-[cubic-bezier(0.34,1.56,0.64,1)]',
                    'light:from-blue-600 light:to-blue-800',
                  )}
                >
                  Find
                </div>
              </Transition>
            </div>

            <h5
              id="drawer-navigation-label"
              data-tag="sidebar__header-title"
              className="light:text-slate-600 cursor-default font-semibold text-gray-400 uppercase"
            >
              Series
            </h5>

            {/* Switch between filer/search modes */}
            <div
              data-tag="series-header__add/filter"
              className="ml-1"
            >
              <SidebarModeSwitch
                isSearchMode={showSearchMode}
                disabled={!activeSeriesId}
                onChange={handleSearchModeChange}
              />
            </div>
          </div>

          <Button
            type="button"
            data-drawer-hide="drawer-navigation"
            data-tag="sidebar__button-close"
            aria-controls="drawer-navigation"
            className={clsx(
              'size-8 shrink-0',
              'inline-flex items-center',
              'rounded-lg p-1.5',
              'text-sm text-gray-400',
              'bg-transparent',
              'cursor-pointer',
              'transition-colors duration-150 ease-out',
              'data-hover:bg-gray-700 data-hover:text-white',
              'light:text-slate-700 light:data-hover:bg-blue-600 light:data-hover:text-slate-100',
            )}
            onClick={closeSidebar}
          >
            <XMarkIcon
              data-tag="sidebar__button-close-icon"
              aria-hidden="true"
              className="size-6 fill-[currentColor]"
            />
            <span className="sr-only">Close menu</span>
          </Button>
        </div>

        {/* Sticky Search/Input */}
        <div
          data-tag="sidebar__actions"
          className={clsx(
            'top-height-header seenit-scroll-shadow sticky',
            'z-30',
            'h-16 w-full',
            'bg-gray-800 px-2 pt-6',
            'light:bg-slate-200',
          )}
        >
          {/* Search/Filter */}
          {showSearchMode ? (
            <Search />
          ) : (
            <div
              data-tag="sidebar__filter"
              className="flex items-center justify-between gap-2"
            >
              <div className="grow">
                <Filter />
              </div>

              <LockWrapper>
                <SidebarFavoritesToggle
                  showOnlyFavorites={isFilterByFavorite}
                  onToggle={toggleFilterByFavorite}
                />
              </LockWrapper>
            </div>
          )}
        </div>

        {/* Search Series/Track Series List */}
        {fetchSeriesError ? (
          <div
            className="flex flex-col items-center"
            data-tag="sidebar__fetch-error"
          >
            <InfoSearchBlock>
              <ErrorTVIcon />
              <h3 className="mt-2 text-base font-semibold text-red-500">Something went wrong</h3>
            </InfoSearchBlock>
            <SeenItButton onClick={handleTryAgain}>Try again</SeenItButton>
          </div>
        ) : (
          <div
            data-tag="sidebar__series"
            className="px-2 pb-3"
          >
            {showSearchMode ? (
              <SearchResults itemClick={handleSearchItemClick} />
            ) : (
              <SeriesList showOnlyFavorites={isFilterByFavorite} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

Sidebar.displayName = 'SidebarComponent';
