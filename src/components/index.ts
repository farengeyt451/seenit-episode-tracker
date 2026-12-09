// Sidebar and its subtree (series list, search, filter) are loaded lazily by EpisodesTracker;
// re-exporting them here would pull them back into the startup bundle
export { EmptySeriesState } from './empty-series-state';
export { EpisodesGrid } from './episodes-grid';
export { EpisodesTracker } from './episodes-tracker';
export { Footer } from './footer';
export { Header } from './header';
export { SeasonHeader } from './season-header';
export { SeriesHeader } from './series-header';
export { SettingsDialog } from './settings-dialog';
export { SupportBlock } from './support-block';
export { WinterDecor, WinterSnowCap } from './winter-decor';
