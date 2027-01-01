/* 离线景色时钟。使用北京时间和沧州太阳高度的近似值，不请求定位、天气或网络。 */
(function (win) {
  'use strict';

  const MINUTE = 60000;
  const BEIJING = 8 * 60;
  const RAD = Math.PI / 180;
  const seasons = ['spring', 'summer', 'autumn', 'winter'];
  const periods = ['day', 'dusk', 'night'];
  const defaultMonths = [
    'winter', 'winter', 'spring', 'spring', 'spring', 'summer',
    'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'
  ];
  const isScene = x => !!x && seasons.includes(x.season) && periods.includes(x.period);
  const inRange = (n, max) => Number.isFinite(n) && Math.abs(n) <= max;

  function options() {
    const cfg = (win.CampusEnvironment && win.CampusEnvironment.clock) || {};
    const months = cfg.seasonByMonth;
    const validMonths = Array.isArray(months) && months.length === 12 &&
      Array.from(months).every(s => seasons.includes(s));
    const validLimits = inRange(cfg.dayAltitude, 90) && inRange(cfg.nightAltitude, 90) &&
      cfg.dayAltitude > cfg.nightAltitude;
    return {
      latitude: inRange(cfg.latitude, 90) ? cfg.latitude : 38.304,
      longitude: inRange(cfg.longitude, 180) ? cfg.longitude : 116.838,
      storageKey: typeof cfg.storageKey === 'string' && cfg.storageKey.trim()
        ? cfg.storageKey : 'campus-environment-clock-v1',
      months: validMonths ? months.slice() : defaultMonths,
      day: validLimits ? cfg.dayAltitude : 6,
      night: validLimits ? cfg.nightAltitude : -6
    };
  }

  function sceneAt(ms, cfg) {
    // 平移后只使用 UTC 日历方法，设备本地时区及其夏令时不会改变校区日期。
    const time = new Date(ms + BEIJING * MINUTE);
    const year = time.getUTCFullYear();
    const jan = Date.UTC(year, 0, 1);
    const days = (Date.UTC(year + 1, 0, 1) - jan) / 86400000;
    const minutes = time.getUTCHours() * 60 + time.getUTCMinutes();
    const dayIndex = Math.floor((time.getTime() - jan) / 86400000);
    // NOAA 近似太阳位置方程，均时差为分钟，赤纬和时角为弧度。
    const g = 2 * Math.PI / days * (dayIndex + minutes / 1440 - 0.5);
    const c = Math.cos, s = Math.sin;
    const eot = 229.18 * (0.000075 + 0.001868*c(g) - 0.032077*s(g)
      - 0.014615*c(2*g) - 0.040849*s(2*g));
    const decl = 0.006918 - 0.399912*c(g) + 0.070257*s(g)
      - 0.006758*c(2*g) + 0.000907*s(2*g) - 0.002697*c(3*g) + 0.00148*s(3*g);
    const lat = cfg.latitude * RAD;
    const angle = ((minutes + eot + 4 * cfg.longitude - BEIJING) / 4 - 180) * RAD;
    const sinAlt = s(lat)*s(decl) + c(lat)*c(decl)*c(angle);
    const degrees = Math.asin(Math.max(-1, Math.min(1, sinAlt))) / RAD;
    const period = degrees >= cfg.day ? 'day' : degrees < cfg.night ? 'night' : 'dusk';
    return { season: cfg.months[time.getUTCMonth()], period, auto: true };
  }

  function create() {
    const cfg = options();
    const doc = win.document;
    const listeners = new Set();
    let state = { season: 'spring', period: 'day', auto: false };
    let timer = null, closed = false, watching = false;
    try {
      const saved = JSON.parse(win.localStorage.getItem(cfg.storageKey));
      if (saved && saved.auto === true) state = sceneAt(Date.now(), cfg);
      else if (isScene(saved) && saved.auto === false) {
        state = { season: saved.season, period: saved.period, auto: false };
      }
    } catch (_) { /* file:// 或隐私模式可能禁止存储，当前页面仍可使用。 */ }

    // A legacy shared link overrides this visit without overwriting the saved setting.
    const weather = win.location?.search ? new URLSearchParams(win.location.search).get('weather') : null;
    if (weather === 'snow' || weather === 'sun' || weather === 'auto') {
      const month = sceneAt(Date.now(), cfg).season;
      const season = weather === 'snow' ? 'winter' : weather === 'auto' ? month :
        state.season === 'winter' ? 'spring' : state.season;
      state = { season, period: 'day', auto: false };
    }
    const get = () => ({ ...state });

    function commit(next, remember) {
      if (closed) return get();
      const changed = next.season !== state.season || next.period !== state.period || next.auto !== state.auto;
      state = next;
      if (remember) {
        try { win.localStorage.setItem(cfg.storageKey, JSON.stringify(state)); }
        catch (_) { /* 保留内存中的选择。 */ }
      }
      if (changed) {
        for (const fn of Array.from(listeners)) {
          if (listeners.has(fn)) fn(get());
        }
      }
      return get();
    }

    function cancel() {
      if (timer !== null) win.clearTimeout(timer);
      timer = null;
    }

    function schedule() {
      cancel();
      if (!closed && state.auto && !doc.hidden) {
        timer = win.setTimeout(refresh, MINUTE - Date.now() % MINUTE);
      }
    }

    function refresh() {
      cancel();
      if (closed || !state.auto || doc.hidden) return;
      try { commit(sceneAt(Date.now(), cfg), false); }
      finally { schedule(); }
    }

    function watch(on) {
      if (!on) cancel();
      if (on === watching) return;
      watching = on;
      const method = on ? 'addEventListener' : 'removeEventListener';
      doc[method]('visibilitychange', refresh);
      win[method]('pageshow', refresh);
      win[method]('pagehide', cancel);
    }

    function setAuto(on) {
      if (closed) return get();
      if (typeof on !== 'boolean') throw new TypeError('setAuto 需要布尔值');
      watch(on);
      try {
        // 关闭时沿用眼前的景色，手动选择不随下一分钟变化。
        return commit(on ? sceneAt(Date.now(), cfg) : { ...state, auto: false }, true);
      } finally { schedule(); }
    }

    function select(change = {}) {
      if (closed) return get();
      const next = {
        season: change.season === undefined ? state.season : change.season,
        period: change.period === undefined ? state.period : change.period,
        auto: false
      };
      if (!isScene(next)) throw new RangeError('未知季节或时段');
      watch(false);
      return commit(next, true);
    }

    function subscribe(fn) {
      if (closed) return () => {};
      if (typeof fn !== 'function') throw new TypeError('subscribe 需要回调函数');
      listeners.add(fn);
      fn(get());
      return () => listeners.delete(fn);
    }

    function destroy() {
      closed = true;
      watch(false);
      listeners.clear();
    }

    watch(state.auto);
    schedule();
    return { get, setAuto, select, subscribe, destroy };
  }

  win.CampusClock = { create };
})(window);
