import { SeriesItem } from '@/components';
import { EmptyTVIcon, InfoSearchBlock } from '@/components/ui';
import { useFilterStore, useSeriesStore, useSettingsStore } from '@/store';
import { FavoritesSeries, Series, TrackingSeriesData } from '@/types';
import { Nullable } from '@/utility-types';
import { RestrictToVerticalAxis } from '@dnd-kit/abstract/modifiers';
import { move } from '@dnd-kit/helpers';
import { DragDropProvider } from '@dnd-kit/react';
import { useSortable } from '@dnd-kit/react/sortable';
import { ArrowsUpDownIcon, Squares2X2Icon } from '@heroicons/react/24/solid';
import { clsx } from 'clsx';
import { FC, JSX, useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/shallow';
import { selectFilteredSeries } from './selectFilteredSeries';

interface SortableProps {
  id: number;
  index: number;
  series: Series;
  trackingSeriesData: Nullable<TrackingSeriesData>;
  activeSeriesId: Nullable<number>;
  favoritesSeriesMap: Record<string, FavoritesSeries>;
  isReorderEnabled: boolean;
  isReorderHinted: boolean;
  handleSeriesClick: (id: number) => void;
}

const Sortable = ({
  id,
  index,
  series,
  trackingSeriesData,
  activeSeriesId,
  favoritesSeriesMap,
  isReorderEnabled,
  isReorderHinted,
  handleSeriesClick,
}: SortableProps) => {
  const { ref, handleRef, isDragging } = useSortable({
    id,
    index,
    disabled: !isReorderEnabled,
    transition: {
      duration: 240,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    },
    modifiers: [RestrictToVerticalAxis],
  });

  return (
    <li
      ref={ref}
      className={clsx('group relative block')}
    >
      <SeriesItem
        key={id}
        series={series}
        trackingData={trackingSeriesData?.[series.id]}
        isActive={series.id === activeSeriesId}
        isFavorite={favoritesSeriesMap[series.id]?.isFavorite}
        isDragging={isDragging}
        itemClick={handleSeriesClick}
      />
      {isReorderEnabled && (
        <button
          ref={handleRef}
          type="button"
          data-tag="series-item__drag-handle"
          aria-label="Drag to reorder"
          title="Drag to reorder"
          onClick={event => event.stopPropagation()}
          className={clsx(
            'absolute top-1/2 right-1 z-10 size-8 -translate-y-1/2',
            'flex touch-none items-center justify-center rounded-md p-1',
            'light:text-slate-500 text-gray-300',
            'opacity-50 transition-opacity duration-150 ease-out',
            'group-hover:opacity-100 focus-visible:opacity-100',
            isDragging ? 'cursor-grabbing opacity-100' : 'cursor-grab',
            isReorderHinted && 'light:text-amber-600 text-amber-300 opacity-100',
          )}
        >
          <Squares2X2Icon className="size-3" />
        </button>
      )}
    </li>
  );
};

export const SeriesList: FC<{
  showOnlyFavorites: boolean;
}> = ({ showOnlyFavorites }): JSX.Element => {
  const {
    activeSeriesId,
    seriesData,
    trackingSeriesData,
    favoritesSeriesMap,
    seriesOrder,
    setActiveSeriesId,
    reorderSeries,
  } = useSeriesStore(
    useShallow(state => ({
      activeSeriesId: state.activeSeriesId,
      seriesData: state.seriesData,
      trackingSeriesData: state.trackingSeriesData,
      favoritesSeriesMap: state.favoritesSeriesMap,
      seriesOrder: state.seriesOrder,
      setActiveSeriesId: state.setActiveSeriesId,
      reorderSeries: state.reorderSeries,
    })),
  );

  const filterQuery = useFilterStore(useShallow(state => state.filterQuery));
  const { isReorderTipSeen, setReorderTipSeen } = useSettingsStore(
    useShallow(state => ({
      isReorderTipSeen: state.isReorderTipSeen,
      setReorderTipSeen: state.setReorderTipSeen,
    })),
  );

  // Settings load asynchronously from chrome storage; until then isReorderTipSeen
  // is the default `false`, which would flash the tip for users who dismissed it.
  const [isSettingsHydrated, setIsSettingsHydrated] = useState(() => useSettingsStore.persist.hasHydrated());

  useEffect(() => {
    if (useSettingsStore.persist.hasHydrated()) {
      setIsSettingsHydrated(true);
      return;
    }

    return useSettingsStore.persist.onFinishHydration(() => setIsSettingsHydrated(true));
  }, []);

  const filteredSeries = useMemo(
    () => selectFilteredSeries(seriesData, filterQuery, showOnlyFavorites, favoritesSeriesMap, seriesOrder),
    [seriesData, filterQuery, showOnlyFavorites, favoritesSeriesMap, seriesOrder],
  );

  // Reordering writes a flat order list, so it is only well-defined over the
  // full, unfiltered list. Disable it while a search or favorites filter is on,
  // and when there is nothing to reorder.
  const isReorderEnabled = !filterQuery?.trim() && !showOnlyFavorites && filteredSeries.length > 1;
  const showReorderTip = isReorderEnabled && isSettingsHydrated && !isReorderTipSeen;

  const handleSeriesClick = (id: number) => {
    setActiveSeriesId(id);
  };

  // The tip collapses before it is marked as seen. It must never change the
  // layout mid-drag (the list would jump under the cursor), so a drag only
  // dismisses it after the drop animation has settled.
  const [tipExit, setTipExit] = useState<Nullable<'now' | 'afterDrop'>>(null);

  const dismissReorderTip = (exit: 'now' | 'afterDrop') => {
    if (!showReorderTip || tipExit) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReorderTipSeen(true);
      return;
    }

    setTipExit(exit);
  };

  return (
    <DragDropProvider
      onDragEnd={event => {
        dismissReorderTip('afterDrop');

        if (!isReorderEnabled || event.canceled) return;

        const currentIds = filteredSeries.map(series => series.id);
        const nextIds = move(currentIds, event);

        const orderChanged = nextIds.some((id, index) => id !== currentIds[index]);

        if (orderChanged) reorderSeries(nextIds);
      }}
    >
      {showReorderTip && (
        <div
          data-tag="series-list__reorder-tip-collapse"
          className={clsx(
            'grid transition-[grid-template-rows,opacity,margin-top] duration-200 ease-out',
            tipExit ? 'mt-0 grid-rows-[0fr] opacity-0' : 'mt-4 grid-rows-[1fr] opacity-220',
            tipExit === 'afterDrop' && 'delay-220',
          )}
          onTransitionEnd={event => {
            if (event.target === event.currentTarget && event.propertyName === 'grid-template-rows') {
              setReorderTipSeen(true);
              setTipExit(null);
            }
          }}
        >
          <div className={clsx('min-h-0', tipExit && 'overflow-hidden')}>
            <div
              data-tag="series-list__reorder-tip"
              role="status"
              className={clsx(
                'motion-safe:animate-tip-appear flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-xs',
                'border-amber-400/25 bg-amber-950/30 text-gray-300',
                'light:border-amber-200 light:bg-amber-50 light:text-slate-700',
              )}
            >
              <ArrowsUpDownIcon className="light:text-amber-600 motion-safe:animate-tip-arrows size-5 shrink-0 text-amber-300" />
              <p className="grow cursor-default leading-snug">
                <span className="light:text-slate-900 block font-semibold text-gray-100">Make the list yours</span>
                Drag a series by{' '}
                <Squares2X2Icon className="light:text-amber-600 inline-block size-3 -translate-y-px align-middle text-amber-300" />{' '}
                to reorder it
              </p>
              <button
                type="button"
                data-tag="series-list__reorder-tip-dismiss"
                onClick={() => dismissReorderTip('now')}
                className={clsx(
                  'shrink-0 cursor-pointer rounded-full px-2.5 py-1 font-semibold transition-colors',
                  'bg-amber-400/15 text-amber-200 hover:bg-amber-400/30',
                  'light:bg-amber-100 light:text-amber-800 light:hover:bg-amber-200',
                )}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
      <ul
        data-tag="series-list"
        className="relative mt-4 flex w-full flex-col gap-4 overflow-hidden"
      >
        {filteredSeries?.length ? (
          filteredSeries.map((series, index) => (
            <Sortable
              series={series}
              trackingSeriesData={trackingSeriesData}
              activeSeriesId={activeSeriesId}
              favoritesSeriesMap={favoritesSeriesMap}
              isReorderEnabled={isReorderEnabled}
              isReorderHinted={showReorderTip && index === 0}
              handleSeriesClick={handleSeriesClick}
              key={series.id}
              id={series.id}
              index={index}
            />
          ))
        ) : (
          <InfoSearchBlock>
            <EmptyTVIcon />
            <h3 className="light:text-slate-800 mt-2 text-base font-semibold text-gray-300">No favorites yet</h3>
            <p className="light:text-slate-700 mt-2 text-sm text-gray-400">Mark a series as favorite to see it here</p>
          </InfoSearchBlock>
        )}
      </ul>
    </DragDropProvider>
  );
};

SeriesList.displayName = 'SeriesListComponent';
