import { router } from 'expo-router';

/**
 * Back to a page that is already open underneath. `router.replace` would put a
 * second copy on top of it each time: memory grows and Android's back button
 * walks through old screens. Opened from a link, it simply shows the page.
 */
export function goHome(page: '/' | '/games' | '/cartoons' = '/'): void {
  router.dismissTo(page);
}
