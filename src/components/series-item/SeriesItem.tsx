import { FavoritePattern, ItemImage } from '@/components/ui';
import { SeriesStatus } from '@/enums';
import { Series, TrackingSeries } from '@/types';
import { Nullable } from '@/utility-types';
import { SparklesIcon } from '@heroicons/react/20/solid';
import { clsx } from 'clsx';
import { FC, JSX, useMemo } from 'react';

interface SeriesItemProps {
  series: Series;
  trackingData: TrackingSeries | undefined;
  isActive: boolean;
  isFavorite: boolean;
  isDragging?: boolean;
  itemClick: (id: number) => void;
}

export const SeriesItem: FC<SeriesItemProps> = ({
  series: { id, image, name, status },
  trackingData,
  isActive,
  isFavorite,
  isDragging = false,
  itemClick,
}): JSX.Element => {
  const isEnded = status === SeriesStatus.Ended;
  const episodesDisplayData = useMemo<Nullable<{ watched: number; total: number; isCompleted: boolean }>>(() => {
    if (!trackingData?.seasons) return null;

    let total = 0;
    let watched = 0;

    const seasons = Object.values(trackingData.seasons);

    seasons.map(season => {
      const episodes = Object.values(season.episodes);

      total += episodes.length;
      watched += episodes.filter(ep => ep.isWatched).length;
    });

    const isCompleted = total === watched;

    return {
      watched,
      total,
      isCompleted,
    };
  }, [trackingData]);

  return (
    <a
      data-tag="series-item"
      className={clsx(
        'group relative flex h-15 w-full overflow-hidden rounded-full',
        'transition-all duration-150 ease-in',
        'light:bg-white light:shadow-sm light:border light:border-slate-200',
        'will-change-transform',
        isActive
          ? 'light:bg-linear-to-r light:from-blue-200/90 light:via-sky-200/80 light:to-slate-50/70 light:border-sky-200 bg-gold-300/8 cursor-default'
          : clsx(
              'light:hover:bg-slate-300 cursor-pointer',
              isDragging ? 'bg-gray-900/90' : 'bg-gray-900/50 hover:bg-gray-900/90',
            ),
        isDragging && 'scale-105',
      )}
      onClick={() => itemClick(id)}
    >
      {isFavorite && <FavoritePattern />}
      {isActive && (
        <span
          data-tag="series-item__active-outline"
          className="light:hidden ring-gold-300/90 pointer-events-none absolute inset-0 z-20 rounded-full ring-[1.5px] ring-inset"
        />
      )}
      <div
        data-tag="series-item__content"
        className={clsx(
          'relative z-10 flex w-full transform items-center gap-2.5 transition-transform delay-50 duration-250 ease-in-out',
        )}
      >
        <div
          data-tag="series-item__cover-wrapper"
          className={clsx('relative h-full w-8 shrink-0')}
        >
          <ItemImage
            image={image}
            seriesName={name}
          />
        </div>
        <div
          data-tag="series-item__info"
          className="flex w-full items-center gap-1"
        >
          <div
            data-tag="series-item__left"
            className={clsx(
              'light:text-slate-900 mt-0 flex flex-col items-start justify-center gap-1 py-1 pr-2 font-semibold text-gray-200',
              'w-54',
            )}
          >
            <h3
              data-tag="series-item__caption"
              title={name}
              className="inline-block w-full max-w-46 items-center truncate align-middle"
            >
              {name}
            </h3>
            {episodesDisplayData && (
              <p
                data-tag="series-item__stat"
                className={clsx(
                  'text-sm',
                  episodesDisplayData.isCompleted
                    ? 'light:text-amber-700 text-amber-400'
                    : 'light:text-slate-600 text-gray-400',
                )}
              >
                {episodesDisplayData.isCompleted && isEnded ? (
                  <span className="inline-flex items-center gap-1">
                    You've seen it all <SparklesIcon className="light:text-amber-700 size-4 text-amber-400" />
                  </span>
                ) : (
                  <>
                    <span
                      className={clsx(
                        'font-bold',
                        isActive && !episodesDisplayData.isCompleted && 'light:text-inherit text-gold-300',
                      )}
                    >{`${episodesDisplayData.watched}/${episodesDisplayData.total}`}</span>{' '}
                    episodes watched
                  </>
                )}
              </p>
            )}
          </div>
        </div>
      </div>
    </a>
  );
};

SeriesItem.displayName = 'SeriesItemComponent';
