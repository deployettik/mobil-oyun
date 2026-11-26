// Telefon kabuğu: oyun sayfasını (game/index.html) içine gömer; kayıt, reklam, satın alma, titreşim ve hatırlatmaları
// telefon tarafında yürütür. Oyunla konuşma dili için: skill → references/kabuk.md
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Animated, AppState, Image, Platform, StatusBar, StyleSheet, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as StoreReview from 'expo-store-review';
import mobileAds, { AdEventType, AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, InterstitialAd, RewardedAd, RewardedAdEventType, TestIds } from 'react-native-google-mobile-ads';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchProducts, finishTransaction, getAvailablePurchases, initConnection, purchaseErrorListener, purchaseUpdatedListener, requestPurchase, restorePurchases } from 'expo-iap';
import GAME_HTML from './game';

// ===================== AYARLAR =====================
const CONFIG = {
  // Kaydın telefonda tutulduğu anahtar. Yayından sonra değiştirme: eski oyuncuların kaydı görünmez olur.
  saveKey: '__SLUG__-save',
  // Açılış ekranının ve oyun yüklenene kadar görünen zeminin rengi (app.json'daki backgroundColor ile aynı olmalı)
  bg: '__BG__',
  // AdMob reklam birimi kimlikleri (ca-app-pub-…/…). null iken ödüllü reklamda Google'ın test reklamı gösterilir,
  // ekran arası reklam ise hiç gösterilmez. Gerçek kimlikler girilmeden mağazaya gönderme.
  rewarded: { ios: null, android: null },
  interstitial: { ios: null, android: null },
  // Mağaza ürünleri: kimlikler App Store Connect ve Play Console'da birebir aynı açılmalı. Satış yoksa null ve [] bırak.
  skuNoAds: null,          // bir kez alınır: ekran arası reklamı kaldırır, ödüllü reklamların ödülünü izletmeden verir
  skuConsumables: [],      // tekrar tekrar alınabilenler (oyun parası paketleri gibi)
  texts: { loading: 'Yükleniyor…', ok: 'Tamam', cancel: 'Vazgeç' },
};
// "testflight" ve "apk" profilleriyle (eas.json) yapılan derlemeler Google'ın test reklamlarını gösterir; böylece AdMob
// uygulamayı onaylamadan da ödüller denenebilir. İncelemeye yalnızca "production" profiliyle yapılan derleme gönderilir.
const TEST_ADS = __DEV__ || process.env.EXPO_PUBLIC_TEST_ADS === '1';
const rewardedId = TEST_ADS ? TestIds.REWARDED : CONFIG.rewarded[Platform.OS] || TestIds.REWARDED;
const interId = TEST_ADS ? TestIds.INTERSTITIAL : CONFIG.interstitial[Platform.OS];
const SKUS = (CONFIG.skuNoAds ? [CONFIG.skuNoAds] : []).concat(CONFIG.skuConsumables);
const NOADS_KEY = CONFIG.saveKey + '-noads';
// Oyun sayfasının sahte adresi: hiçbir yere bağlanmaz, yalnızca sayfaya sabit bir köken verir (localStorage bunun için gerekir)
const ORIGIN = 'https://oyun.invalid/';

export default function App() {
  return <SafeAreaProvider><Game /></SafeAreaProvider>;
}

function Game() {
  const web = useRef(null);
  const ad = useRef({ inst: null, ready: false, pending: null, earned: false, unsub: [] });
  const inter = useRef({ inst: null, ready: false, unsub: [] });
  const shop = useRef({ p: {}, noads: false, ok: false }); // ürün kimliğine göre fiyatlar, reklamsız alındı mı, mağaza cevap verdi mi
  const [boot, setBoot] = useState(null);                  // oyun başlamadan önce kaydı geri yükleyen betik
  const loaded = useRef(false), queue = useRef([]);

  // Yükleme ekranı: oyun sayfası hazır olana kadar uygulamayı örter (en az bir saniye, yanıp sönmesin diye)
  const [splash, setSplash] = useState(true);
  const fade = useRef(new Animated.Value(1)).current, bar = useRef(new Animated.Value(0)).current, t0 = useRef(Date.now());
  useEffect(() => { Animated.timing(bar, { toValue: 0.85, duration: 1800, useNativeDriver: false }).start(); }, [bar]);
  const hideSplash = useCallback(() => {
    setTimeout(() => {
      Animated.timing(bar, { toValue: 1, duration: 220, useNativeDriver: false }).start(() =>
        Animated.timing(fade, { toValue: 0, duration: 350, useNativeDriver: true }).start(() => setSplash(false)));
    }, Math.max(0, 1100 - (Date.now() - t0.current)));
  }, [bar, fade]);

  // Oyunun içinde bir betik çalıştırır; sayfa hazır değilse sıraya alır
  const run = useCallback(js => { if (loaded.current && web.current) web.current.injectJavaScript(js + ' true;'); else queue.current.push(js); }, []);
  const pushShop = useCallback(() => run(`window.__iapInfo && window.__iapInfo(${JSON.stringify(shop.current)});`), [run]);

  // ---------- Ekran arası reklam ----------
  const loadInter = useCallback(() => {
    const a = inter.current; a.unsub.forEach(u => u()); a.unsub = []; a.ready = false;
    if (!interId || shop.current.noads) return;
    const inst = InterstitialAd.createForAdRequest(interId, { requestNonPersonalizedAdsOnly: true });
    a.inst = inst;
    a.unsub = [
      inst.addAdEventListener(AdEventType.LOADED, () => { a.ready = true; }),
      inst.addAdEventListener(AdEventType.CLOSED, () => loadInter()),
      inst.addAdEventListener(AdEventType.ERROR, () => { a.ready = false; setTimeout(loadInter, 60000); }),
    ];
    inst.load();
  }, []);
  const setNoAds = useCallback(() => {
    shop.current.noads = true; AsyncStorage.setItem(NOADS_KEY, '1').catch(() => {});
    inter.current.unsub.forEach(u => u()); inter.current.unsub = []; inter.current.ready = false; inter.current.inst = null; pushShop();
  }, [pushShop]);

  // ---------- Mağaza: bağlan, fiyatları oku, daha önce alınanı geri ver, sonra satın almaları dinle ----------
  useEffect(() => {
    if (!SKUS.length) return undefined;
    let subs = [], alive = true;
    const got = async p => {
      if (!p || p.purchaseState !== 'purchased') return; // ör. ebeveyn onayı bekleyen alım: ödenince yeniden gelir
      if (p.productId === CONFIG.skuNoAds) { setNoAds(); try { await finishTransaction({ purchase: p, isConsumable: false }); } catch (e) { /* sonraki açılışta yeniden sorulur */ } }
      else if (CONFIG.skuConsumables.includes(p.productId)) {
        // Oyun işlem kimliğini hatırlar; iki kez teslim edilen alım yalnızca bir kez verilir
        run(`window.__iapDone && window.__iapDone(${JSON.stringify(p.productId)}, ${JSON.stringify(String(p.id))});`);
        try { await finishTransaction({ purchase: p, isConsumable: true }); } catch (e) { /* sonraki açılışta yeniden sorulur */ }
      }
    };
    (async () => {
      try {
        await initConnection(); if (!alive) return;
        subs = [purchaseUpdatedListener(got), purchaseErrorListener(e => run(`window.__iapErr && window.__iapErr(${JSON.stringify(String((e && e.code) || ''))});`))];
        const list = await fetchProducts({ skus: SKUS, type: 'in-app' });
        (list || []).forEach(x => { shop.current.p[x.id] = x.displayPrice; });
        shop.current.ok = (list || []).length > 0; pushShop();
        const mine = await getAvailablePurchases();
        for (const p of mine || []) await got(p);
      } catch (e) { /* bu cihazda mağaza yok: oyun "mağazaya ulaşılamıyor" gösterir */ }
    })();
    return () => { alive = false; subs.forEach(s => s.remove()); };
  }, [pushShop, run, setNoAds]);

  // ---------- Ödüllü reklam ----------
  const adDone = useCallback((id, ok) => {
    if (web.current && id != null) web.current.injectJavaScript(`window.__adDone && window.__adDone(${Number(id)}, ${ok ? 'true' : 'false'}); true;`);
  }, []);
  const loadAd = useCallback(() => {
    const a = ad.current;
    a.unsub.forEach(u => u());
    a.ready = false; a.earned = false;
    const inst = RewardedAd.createForAdRequest(rewardedId, { requestNonPersonalizedAdsOnly: true });
    a.inst = inst;
    a.unsub = [
      inst.addAdEventListener(RewardedAdEventType.LOADED, () => { a.ready = true; }),
      inst.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { a.earned = true; }),
      inst.addAdEventListener(AdEventType.CLOSED, () => { const id = a.pending; a.pending = null; adDone(id, a.earned); loadAd(); }),
      inst.addAdEventListener(AdEventType.ERROR, () => { const id = a.pending; a.pending = null; a.ready = false; if (id != null) adDone(id, false); setTimeout(loadAd, 20000); }),
    ];
    inst.load();
  }, [adDone]);

  // Reklam rızası sorulan oyuncu (AB / Birleşik Krallık) seçimini sonradan değiştirebilmeli; oyun bunun için bir düğme gösterir
  const privacyBtn = useRef(false);
  const showPrivacyBtn = useCallback(() => {
    if (web.current && privacyBtn.current) web.current.injectJavaScript('window.__privacyBtn = true; window.__privacyOn && window.__privacyOn(); true;');
  }, []);

  // Android kamera çentiğinin ve sistem çubuklarının altına çizer ve bunu sayfaya her zaman bildirmez;
  // o yüzden kenar boşlukları oyuna doğrudan söylenir (iOS bunları env(safe-area-inset-*) ile kendisi okur).
  const insets = useSafeAreaInsets();
  const insetJs = Platform.OS === 'android' ? `(function(){var s=document.documentElement.style;s.setProperty('--st','${Math.round(insets.top)}px');s.setProperty('--sl','${Math.round(insets.left)}px');s.setProperty('--sr','${Math.round(insets.right)}px');s.setProperty('--sb','${Math.round(insets.bottom)}px');})(); true;` : '';
  useEffect(() => { if (insetJs && web.current) web.current.injectJavaScript(insetJs); }, [insetJs]);

  // ---------- Hatırlatmalar ----------
  // Oyun, oyuncuyu neyin beklediğinin listesini tutar ([zaman, başlık, metin]). Uygulama arka plana geçince kurulur,
  // öne gelince silinir; böylece oynarken hiçbiri çıkmaz.
  const notes = useRef([]);
  useEffect(() => {
    const sync = async state => {
      try {
        await Notifications.cancelAllScheduledNotificationsAsync();
        if (state !== 'background' || !(await Notifications.getPermissionsAsync()).granted) return;
        const now = Date.now();
        for (const n of notes.current.slice(0, 5)) {
          if (!Array.isArray(n) || !(n[0] > now + 60000)) continue;
          await Notifications.scheduleNotificationAsync({ content: { title: String(n[1]), body: String(n[2]), sound: true }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(n[0]) } });
        }
      } catch (e) { /* hatırlatmalar isteğe bağlı */ }
    };
    sync(AppState.currentState);
    const sub = AppState.addEventListener('change', sync);
    return () => sub.remove();
  }, []);

  // ---------- Açılış: kaydı oku, reklam rızasını sor, reklamları başlat ----------
  useEffect(() => {
    Promise.all([AsyncStorage.getItem(CONFIG.saveKey), AsyncStorage.getItem(NOADS_KEY).catch(() => null)])
      .then(([raw, na]) => {
        if (na === '1') shop.current.noads = true;
        let js = 'true;';
        try { const s = raw && JSON.parse(raw); if (s && s.k && s.v) js = `try{localStorage.setItem(${JSON.stringify(s.k)}, ${JSON.stringify(s.v)});}catch(e){} true;`; } catch (e) { /* bozuk kayıt: baştan başla */ }
        setBoot(`window.__iapBoot=${JSON.stringify(shop.current)};` + js);
      })
      .catch(() => setBoot('true;'));
    // Yasanın gerektirdiği yerde reklam rızası sorulur (form AdMob > Gizlilik ve mesajlaşma'da hazırlanır), sonra reklamlar başlar.
    // Rıza servisine ulaşılamazsa yine de reklam yüklenir: bütün istekler kişiselleştirilmemiş reklam ister.
    AdsConsent.gatherConsent()
      .then(info => {
        privacyBtn.current = info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
        showPrivacyBtn();
        return info.canRequestAds;
      }, () => true)
      .then(ok => (ok ? mobileAds().initialize().then(() => { loadAd(); loadInter(); }) : null))
      .catch(() => {});
    return () => { ad.current.unsub.forEach(u => u()); inter.current.unsub.forEach(u => u()); };
  }, [loadAd, loadInter, showPrivacyBtn]);

  // ---------- Oyundan gelen istekler ----------
  const onMessage = useCallback(ev => {
    let m; try { m = JSON.parse(ev.nativeEvent.data); } catch (e) { return; }
    if (m.t === 'save' && typeof m.k === 'string' && typeof m.v === 'string') {
      AsyncStorage.setItem(CONFIG.saveKey, JSON.stringify({ k: m.k, v: m.v })).catch(() => {});
      if (Array.isArray(m.n)) notes.current = m.n;
    }
    // Yazı sorma (ör. oyuncu adı): iOS telefonun kendi penceresini kullanır; Android'de oyun kendi kutusunu gösterir
    else if (m.t === 'ask' && typeof m.tag === 'string') {
      const done = v => { if (web.current && v) web.current.injectJavaScript(`window.__askDone && window.__askDone(${JSON.stringify(m.tag)}, ${JSON.stringify(String(v).slice(0, 200))}); true;`); };
      if (Platform.OS === 'ios') Alert.prompt(String(m.title || ''), String(m.msg || ''), [{ text: CONFIG.texts.cancel, style: 'cancel' }, { text: CONFIG.texts.ok, onPress: done }], 'plain-text', typeof m.cur === 'string' ? m.cur : '');
    }
    else if (m.t === 'askNotify') Notifications.requestPermissionsAsync().catch(() => {});
    else if (m.t === 'buzz') Haptics.impactAsync(m.ms >= 30 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    // Oyun bir başarıdan sonra puan ister; oyuncu önce ödülünü görsün diye biraz beklenir
    else if (m.t === 'review') setTimeout(() => { StoreReview.isAvailableAsync().then(ok => ok && StoreReview.requestReview()).catch(() => {}); }, 2500);
    else if (m.t === 'privacy') AdsConsent.showPrivacyOptionsForm().catch(() => {});
    else if (m.t === 'inter') {
      const a = inter.current;
      if (a.ready && a.inst && !shop.current.noads && ad.current.pending == null) { a.ready = false; a.inst.show().then(() => run('window.__interDone && window.__interDone(true);'), () => loadInter()); }
    }
    else if (m.t === 'buy' && typeof m.sku === 'string' && SKUS.includes(m.sku)) {
      requestPurchase({ request: { apple: { sku: m.sku }, google: { skus: [m.sku] } }, type: 'in-app' }).catch(e => run(`window.__iapErr && window.__iapErr(${JSON.stringify(String((e && e.code) || ''))});`));
    }
    else if (m.t === 'restore') {
      restorePurchases().then(() => getAvailablePurchases()).then(list => {
        const has = (list || []).some(p => p.productId === CONFIG.skuNoAds && p.purchaseState === 'purchased');
        if (has) setNoAds();
        run(`window.__iapRestored && window.__iapRestored(${has ? 'true' : 'false'});`);
      }).catch(() => run('window.__iapRestored && window.__iapRestored(false);'));
    }
    else if (m.t === 'ad') {
      const a = ad.current;
      if (a.ready && a.inst && a.pending == null) { a.pending = m.id; a.earned = false; a.inst.show().catch(() => { a.pending = null; adDone(m.id, false); loadAd(); }); }
      else adDone(m.id, false);
    }
  }, [adDone, loadAd, loadInter, run, setNoAds]);

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      {boot && (
        <WebView
          ref={web}
          style={styles.web}
          source={{ html: GAME_HTML, baseUrl: ORIGIN }}
          originWhitelist={['*']}
          injectedJavaScriptBeforeContentLoaded={boot}
          onMessage={onMessage}
          onLoadEnd={() => { hideSplash(); loaded.current = true; const q = queue.current; queue.current = []; q.forEach(js => web.current && web.current.injectJavaScript(js + ' true;')); pushShop(); showPrivacyBtn(); if (insetJs && web.current) web.current.injectJavaScript(insetJs); }}
          javaScriptEnabled
          domStorageEnabled
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          bounces={false}
          overScrollMode="never"
          textZoom={100}
          setSupportMultipleWindows={false}
          allowsBackForwardNavigationGestures={false}
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          // Oyun tek bir gömülü sayfadır; ondan başka hiçbir yere gidilmez
          onShouldStartLoadWithRequest={req => req.url.startsWith(ORIGIN) || req.url === 'about:blank'}
        />
      )}
      {splash && (
        <Animated.View style={[styles.splash, { opacity: fade }]} pointerEvents="none">
          <Image source={require('./assets/splash-icon.png')} style={styles.logo} resizeMode="contain" />
          <View style={styles.foot}><View style={styles.track}><Animated.View style={[styles.fill, { width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} /></View>
          <Text style={styles.hint}>{CONFIG.texts.loading}</Text></View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: CONFIG.bg },
  web: { flex: 1, backgroundColor: CONFIG.bg },
  splash: { ...StyleSheet.absoluteFillObject, backgroundColor: CONFIG.bg, alignItems: 'center', justifyContent: 'center' },
  // Sistemin açılış ekranıyla aynı resim, aynı boy, aynı yer (app.json: imageWidth 160); devralırken hiçbir şey zıplamaz
  logo: { width: 160, height: 160 },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 22, alignItems: 'center' },
  track: { width: 220, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.14)', overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: '#ffd35a' },
  hint: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 6 },
});
