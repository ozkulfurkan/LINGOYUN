import { AppStack } from '@/components/AppStack';
import { ThemeProvider } from '@/theme';

/**
 * The free level test (LNG-52) is for grown-ups and can be opened before any
 * profile exists, so it always uses the adult theme.
 */
export default function LevelTestLayout() {
  return (
    <ThemeProvider profileType="adult">
      <AppStack />
    </ThemeProvider>
  );
}
