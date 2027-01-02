import i18n from '@/i18n';

import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import Purchases from 'react-native-purchases';

import HomeScreen from '@/app/index';
import ParentGateScreen from '@/app/parent-gate';
import PaywallScreen from '@/app/paywall';
import {
  addProfile,
  deleteProfile,
  profilesStore,
  setCourseLevel,
  type ProfileType,
} from '@/features/profiles';
import { closeGate } from '@/features/parental-gate';
import { PRODUCT_IDS } from '@/features/subscription';
import tr from '@/i18n/tr.json';
import { STORE_WAIT_MS } from '@/lib/purchases';
import { clearTestAccess, startTestTrial } from '../test-support/access';

const ROUTES = { index: HomeScreen, 'parent-gate': ParentGateScreen, paywall: PaywallScreen };
const DAY = 86_400_000;

const annual = { product: { price: 840, priceString: '₺840,00' } };
const monthly = { product: { price: 100, priceString: '₺100,00' } };

const info = (over: object = {}) => ({
  entitlements: { active: {} },
  nonSubscriptionTransactions: [],
  ...over,
});
const subscribed = info({
  entitlements: {
    active: {
      family: { isActive: true, willRenew: true, expirationDateMillis: Date.now() + 30 * DAY },
    },
  },
});
const trialStarted = info({
  nonSubscriptionTransactions: [
    { productIdentifier: PRODUCT_IDS.trial, purchaseDate: new Date().toISOString() },
  ],
});

const store = jest.mocked(Purchases);

/** After a purchase the store keeps answering with the new state. */
function storeAnswers(next: object) {
  store.getCustomerInfo.mockResolvedValue(next as never);
  return { customerInfo: next } as never;
}

function seedProfile(type: ProfileType, level: string) {
  const added = profilesStore.update((s, d) =>
    addProfile(s, { nickname: 'Deniz', type, courseId: 'tr-en' }, d),
  );
  if (!added.ok) throw new Error(added.error);
  profilesStore.update((s) => setCourseLevel(s, added.value.activeId!, level));
}

const NUMBER: Record<string, number> = Object.fromEntries(
  Object.entries(tr.gate.numbers).map(([n, word]) => [word, Number(n)]),
);

async function passGate() {
  const question = screen.getByTestId('gate-question').props.children as string;
  const [a, , b] = question.split(' ');
  for (const d of String(NUMBER[a] * NUMBER[b])) await fireEvent.press(screen.getByLabelText(d));
}

async function press(label: string | RegExp) {
  await fireEvent.press(screen.getByLabelText(label));
}

describe('family plans', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('tr');
    jest.clearAllMocks();
    clearTestAccess();
    closeGate();
    store.getOfferings.mockResolvedValue({ current: { annual, monthly }, all: {} } as never);
  });

  afterEach(() => profilesStore.getState().profiles.forEach((p) => deleteProfile(p.id)));

  it("locks the map until a grown-up starts the free trial; a grown-up's profile has no gate", async () => {
    seedProfile('adult', 'A1');
    store.getProducts.mockResolvedValue([{ identifier: PRODUCT_IDS.trial }] as never);
    store.purchaseStoreProduct.mockImplementation(async () => storeAnswers(trialStarted));
    await renderRouter(ROUTES);

    // Playable with ads; the card on the map offers the trial (LNG-68).
    expect(screen.getByText('7 gün reklamsız dene')).toBeTruthy();
    expect(screen.getByLabelText(/^1\. Selamlaşma/)).toBeTruthy();

    await press('Paketleri gör');
    expect(screen.queryByTestId('gate-question')).toBeNull();
    expect(await screen.findByText('Bütün aile için LINGOYUN')).toBeTruthy();
    expect(await screen.findByLabelText('Yıllık. ₺840,00 / yıl · %30 tasarruf')).toBeTruthy();
    expect(screen.getByLabelText('Aylık. ₺100,00 / ay')).toBeTruthy();

    await press('Ücretsiz denemeyi başlat');
    expect(store.getProducts).toHaveBeenCalledWith([PRODUCT_IDS.trial], 'NON_SUBSCRIPTION');
    expect(await screen.findByLabelText(/^1\. Selamlaşma/)).toBeTruthy();
    expect(screen.queryByText('7 gün reklamsız dene')).toBeNull();
  });

  it('keeps the map open with ads once the trial has ended, and sells a plan behind the gate', async () => {
    seedProfile('kid', 'L1');
    startTestTrial(Date.now() - 8 * DAY);
    store.purchasePackage.mockImplementation(async () => storeAnswers(subscribed));
    await renderRouter(ROUTES);

    expect(screen.getByText('Reklamsız oyna')).toBeTruthy();
    expect(screen.getByLabelText(/^1\. /)).toBeTruthy();

    await press('Ebeveyn: paketleri gör');
    await passGate();
    expect(await screen.findByText(tr.paywall.trialEnded)).toBeTruthy();
    expect(screen.queryByLabelText('Ücretsiz denemeyi başlat')).toBeNull();

    await press('Aylık. ₺100,00 / ay');
    await press('Abone ol');
    expect(store.purchasePackage).toHaveBeenCalledWith(monthly);
    // Back on the river map: the first theme's stone.
    expect(await screen.findByLabelText(/^1\. /)).toBeTruthy();
    expect(screen.queryByText('Reklamsız oyna')).toBeNull();
  });

  it('stays on the plans when a purchase is cancelled or nothing can be restored', async () => {
    seedProfile('adult', 'A1');
    startTestTrial(Date.now() - 8 * DAY);
    store.purchasePackage.mockRejectedValue({ code: '1', userCancelled: true });
    await renderRouter(ROUTES, { initialUrl: '/paywall' });

    await screen.findByLabelText('Yıllık. ₺840,00 / yıl · %30 tasarruf');
    await press('Abone ol');
    expect(store.purchasePackage).toHaveBeenCalledWith(annual);
    expect(screen.getByText('Bütün aile için LINGOYUN')).toBeTruthy();
    expect(screen.queryByText('İşlem tamamlanamadı. Lütfen tekrar dene.')).toBeNull();

    await press('Satın alımları geri yükle');
    expect(
      await screen.findByText('Bu hesapta geri yüklenecek bir abonelik bulunamadı.'),
    ).toBeTruthy();
  });

  it('shows a way back when the plans cannot be loaded', async () => {
    seedProfile('adult', 'A1');
    store.getOfferings.mockRejectedValue(new Error('offline'));
    await renderRouter(ROUTES, { initialUrl: '/paywall' });
    expect(await screen.findByText(/Paketler yüklenemedi/)).toBeTruthy();
    await press('Şimdi değil');
    expect(await screen.findByText('7 gün reklamsız dene')).toBeTruthy();
  });

  // BUG-7: the message was at the end of the page, below the fold, so a trial
  // the store could not start looked like a button that does nothing.
  describe('a free trial that does not start says so next to the button', () => {
    const footer = () => within(screen.getByTestId('paywall-actions'));

    beforeEach(async () => {
      seedProfile('adult', 'A1');
      await renderRouter(ROUTES, { initialUrl: '/paywall' });
      await screen.findByLabelText('Aylık. ₺100,00 / ay');
    });
    afterEach(() => jest.useRealTimers());

    it('when the App Store does not offer the trial', async () => {
      store.getProducts.mockResolvedValue([]);
      await press('Ücretsiz denemeyi başlat');
      expect(await footer().findByText(/App Store şu an ücretsiz denemeyi vermedi/)).toBeTruthy();
    });

    it('when the purchase fails', async () => {
      store.getProducts.mockResolvedValue([{ identifier: PRODUCT_IDS.trial }] as never);
      store.purchaseStoreProduct.mockRejectedValue({ code: '2' });
      await press('Ücretsiz denemeyi başlat');
      expect(await footer().findByText(/İşlem tamamlanamadı/)).toBeTruthy();
    });

    it('when the store says yes but reports no trial', async () => {
      store.getProducts.mockResolvedValue([{ identifier: PRODUCT_IDS.trial }] as never);
      store.purchaseStoreProduct.mockResolvedValue({ customerInfo: info() } as never);
      await press('Ücretsiz denemeyi başlat');
      expect(await footer().findByText(/İşlem tamamlanamadı/)).toBeTruthy();
    });

    it('while the store is answering, and gives up when it never does', async () => {
      jest.useFakeTimers();
      store.getProducts.mockReturnValue(new Promise(() => {}));
      await press('Ücretsiz denemeyi başlat');
      expect(footer().getByLabelText('App Store’a bağlanılıyor…')).toBeTruthy();
      await act(async () => jest.advanceTimersByTime(STORE_WAIT_MS));
      expect(footer().getByText(/App Store şu an ücretsiz denemeyi vermedi/)).toBeTruthy();
      // The button works again.
      expect(footer().getByLabelText('Ücretsiz denemeyi başlat')).toBeTruthy();
    });
  });
});
