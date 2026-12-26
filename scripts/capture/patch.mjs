// CI only: lets launch arguments choose the sample family and the screen.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';

const edit = (file, pairs) => {
  let text = readFileSync(file, 'utf8');
  for (const [from, to] of pairs) {
    if (text.split(from).length !== 2) throw new Error(`${file}: expected once: ${from}`);
    text = text.replace(from, () => to);
  }
  writeFileSync(file, text);
};
copyFileSync('scripts/capture/scenes.ts', 'src/lib/captureScenes.ts');
edit('src/storage/storage.ts', [
  ["import { createMMKV } from 'react-native-mmkv';", "import { createMMKV } from 'react-native-mmkv';\nimport { seedFamily } from '@/lib/captureScenes';"],
  ["createMMKV({ id: 'lingoyun' });", "createMMKV({ id: 'lingoyun' });\nseedFamily(storage);"],
]);
edit('src/lib/purchases.ts', [
  ['  if (configured) return true;', '  if (!realStore) return false;\n  if (configured) return true;'],
  ["import { loadTrial, saveTrial } from '@/storage/trial';", "import { loadTrial, saveTrial } from '@/storage/trial';\nimport { realStore } from '@/lib/captureScenes';"],
]);
edit('src/app/_layout.tsx', [
  ["import { useChildBackLock } from '@/lib/useChildBackLock';", "import { useChildBackLock } from '@/lib/useChildBackLock';\nimport { captureRoute } from '@/lib/captureScenes';\nimport { router } from 'expo-router';"],
  ['  useChildBackLock();', "  useChildBackLock();\n  useEffect(() => {\n    if (captureRoute) setTimeout(() => router.push(captureRoute as '/'), 1500);\n  }, []);"],
]);
