// Keeps the Labor % Tracker's weeks in the database and in this browser in step.
// Used by mint-labor.html and by the dashboard home page (index.html).
// The browser copy stays as a working copy, so nothing is lost if the database cannot be reached:
// changes are remembered as "pending" and sent the next time a sync works.
window.MintLabor = (function () {
  var DATA = 'mint_labor_v2', OLD = 'mint_labor_v1', PENDING = 'mint_labor_pending', SEEDED = 'mint_labor_seeded', TARGET = 'mint_labor_target';
  var chain = Promise.resolve();
  function get(k, fallback) { try { var v = localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; } }
  function put(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function dated(list) { return list.filter(function (w) { return w.weekStart; }); }
  function byWeek(list) { var m = {}; dated(list).forEach(function (w) { m[w.weekStart] = w; }); return m; }
  function same(a, b) { return Number(a.revenue) === Number(b.revenue) && Number(a.payroll) === Number(b.payroll) && (a.notes || '') === (b.notes || ''); }

  // Call before saving: works out which weeks changed and remembers them until they reach the database.
  function noteChanges(before, after) {
    var a = byWeek(before), b = byWeek(after), p = get(PENDING, {}), stamp = Date.now() + Math.random();
    Object.keys(a).forEach(function (k) { if (!b[k]) p[k] = stamp; });
    Object.keys(b).forEach(function (k) { if (!a[k] || !same(a[k], b[k])) p[k] = stamp; });
    put(PENDING, p);
  }
  async function pull(sb) {
    var r = await sb.from('labor_weeks').select('*').order('week_start', { ascending: true });
    if (r.error) throw r.error;
    return r.data;
  }
  async function run(sb) {
    try {
      var rows = await pull(sb), local = get(DATA, []), mine = byWeek(local), pending = get(PENDING, {});
      if (!get(SEEDED, false)) {   // first time on this browser: send up any week the database does not have
        var have = {}; rows.forEach(function (r) { have[r.week_start] = true; });
        Object.keys(mine).forEach(function (k) { if (!have[k] && !pending[k]) pending[k] = 1; });
      }
      var keys = Object.keys(pending), ups = [], dels = [];
      keys.forEach(function (k) {
        var w = mine[k];
        if (w) ups.push({ week_start: k, revenue: Number(w.revenue), payroll: Number(w.payroll), notes: w.notes || null, updated_at: new Date().toISOString() });
        else dels.push(k);
      });
      if (ups.length) { var u = await sb.from('labor_weeks').upsert(ups, { onConflict: 'week_start' }); if (u.error) throw u.error; }
      if (dels.length) { var d = await sb.from('labor_weeks').delete().in('week_start', dels); if (d.error) throw d.error; }
      if (keys.length) rows = await pull(sb);

      // Anything changed while we were talking to the database stays pending and keeps its local value.
      var nowLocal = get(DATA, []), nowMine = byWeek(nowLocal), left = get(PENDING, {});
      keys.forEach(function (k) { if (left[k] === undefined || left[k] === pending[k]) delete left[k]; });
      var merged = nowLocal.filter(function (w) { return !w.weekStart; });   // old entries with no date yet stay in this browser
      rows.forEach(function (r) {
        if (left[r.week_start]) return;
        merged.push(Object.assign({ id: Date.parse(r.week_start), createdAt: r.updated_at }, nowMine[r.week_start] || {},
          { weekStart: r.week_start, revenue: Number(r.revenue), payroll: Number(r.payroll), notes: r.notes || '' }));
      });
      Object.keys(left).forEach(function (k) { if (nowMine[k]) merged.push(nowMine[k]); });
      if (get(DATA, null) !== null || localStorage.getItem(OLD) === null) { put(DATA, merged); put(SEEDED, true); }
      put(PENDING, left);

      // The target % is shared too.
      var t = await sb.from('settings').select('*').eq('key', 'labor_target');
      if (!t.error) {
        var lt = localStorage.getItem(TARGET);
        if (t.data.length) localStorage.setItem(TARGET, String(parseFloat(t.data[0].value)));
        else if (lt) await saveTarget(sb, lt);
      }
      return { ok: true, weeks: dated(merged) };
    } catch (e) {
      return { ok: false, error: e.message || String(e), weeks: dated(get(DATA, [])) };
    }
  }
  function saveTarget(sb, v) {
    return sb.from('settings').upsert({ key: 'labor_target', value: String(v), updated_at: new Date().toISOString() }, { onConflict: 'key' });
  }
  return {
    noteChanges: noteChanges, saveTarget: saveTarget,
    sync: function (sb) { chain = chain.then(function () { return run(sb); }); return chain; },
    needsFirstOpen: function () { return localStorage.getItem(DATA) === null && localStorage.getItem(OLD) !== null; },
    target: function () { return parseFloat(localStorage.getItem(TARGET)) || 35; }
  };
})();
