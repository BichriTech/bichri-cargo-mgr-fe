import {
  CellStyleModule,
  ClientSideRowModelModule,
  LocaleModule,
  ModuleRegistry,
  NumberFilterModule,
  PaginationModule,
  QuickFilterModule,
  RowStyleModule,
  TextFilterModule,
  themeQuartz,
} from 'ag-grid-community';

// Only the AG Grid features the app uses, to keep the build small.
// If the console says a module is missing, import it and add it here.
ModuleRegistry.registerModules([
  CellStyleModule,
  ClientSideRowModelModule,
  LocaleModule,
  NumberFilterModule,
  PaginationModule,
  QuickFilterModule,
  RowStyleModule,
  TextFilterModule,
]);

// Shared look for every AG Grid in the app. The colors come from the
// variables in form-theme.css or form-theme-light.css.
export const gridTheme = themeQuartz.withParams({
  accentColor: 'var(--form-purple-light)',
  backgroundColor: 'var(--form-input-bg)',
  foregroundColor: 'var(--form-text)',
  chromeBackgroundColor: 'var(--form-card-bg)',
  headerBackgroundColor: 'var(--form-page-bg)',
  headerTextColor: 'var(--form-text)',
  headerFontWeight: 600,
  browserColorScheme: 'inherit',
  fontFamily: 'inherit',
  fontSize: 15,
  headerHeight: 50,
  rowHeight: 50,
  wrapperBorderRadius: 'var(--form-radius)',
});
