window.__ModuleLoader__.load({
  id: 'dsh-fatfish-endocrine',
  factory(require) {
    'use strict'

    var React = require('react')
    var module = { exports: {} }
    var exports = module.exports

    exports.inject = ['slots', 'sidebarRight', 'sidebarRightTabs']

    var API = '/fatfish-endocrine'
    var TAB_ID = '@local/dsh-fatfish-endocrine/panel'
    var TAB_KIND = 'fatfishEndocrine'
    var PHASES = [
      { id: 'menstrual', label: '经期' },
      { id: 'follicular', label: '卵泡' },
      { id: 'ovulation', label: '排卵' },
      { id: 'luteal', label: '黄体' },
    ]

    var CSS = [
      '.ffe-root{display:flex;flex-direction:column;gap:10px;height:100%;min-height:0;padding:12px;box-sizing:border-box;color:var(--dsw-alias-label-primary,#e6edf6);font-size:12px;line-height:1.5;overflow:auto}',
      '.ffe-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex:0 0 auto}',
      '.ffe-title{font-size:13px;font-weight:600;margin:0}',
      '.ffe-hour{font-size:11px;color:var(--dsw-alias-label-secondary,#9aa8ba);font-variant-numeric:tabular-nums}',
      '.ffe-scen{display:flex;gap:6px;flex-wrap:wrap;flex:0 0 auto}',
      '.ffe-btn{cursor:pointer;border:1px solid var(--dsw-alias-border-l1,#2b394c);background:var(--dsw-alias-bg-layer-1,#18233a);color:var(--dsw-alias-label-primary,#e6edf6);border-radius:6px;padding:3px 9px;font-size:12px;line-height:1.4;font-family:inherit}',
      '.ffe-btn.is-on{border-color:var(--dsw-alias-brand-primary,#4c9aff);color:var(--dsw-alias-brand-primary,#4c9aff)}',
      '.ffe-btn:hover{border-color:var(--dsw-alias-brand-primary,#6aa8ff);color:var(--dsw-alias-brand-primary,#6aa8ff)}',
      '.ffe-btn:active{transform:translateY(1px)}',
      '.ffe-btn.is-on{border-color:var(--dsw-alias-brand-primary,#6aa8ff);color:var(--dsw-alias-brand-primary,#6aa8ff)}',
      '.ffe-list{display:flex;flex-direction:column;gap:4px;flex:0 0 auto}',
      '.ffe-row{display:grid;grid-template-columns:92px 1fr 46px;gap:6px;align-items:center;padding:3px 4px;border-radius:5px;cursor:pointer}',
      '.ffe-row:hover{background:var(--dsw-alias-bg-layer-1,#18233a)}',
      '.ffe-row.is-sel{background:var(--dsw-alias-bg-layer-2,#22304a)}',
      '.ffe-name{display:flex;flex-direction:column;min-width:0}',
      '.ffe-name b{font-weight:600;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.ffe-name span{font-size:10px;color:var(--dsw-alias-label-secondary,#9aa8ba);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.ffe-track{position:relative;height:7px;border-radius:4px;background:var(--dsw-alias-bg-layer-2,#22304a);overflow:hidden}',
      '.ffe-fill{position:absolute;left:0;top:0;bottom:0;border-radius:4px;transition:width .25s ease}',
      '.ffe-val{text-align:right;font-variant-numeric:tabular-nums;font-size:12px;color:var(--dsw-alias-label-primary,#e6edf6)}',
      '.ffe-treat{flex:0 0 auto;border-top:1px solid var(--dsw-alias-border-l1,#2b394c);padding-top:8px;display:flex;flex-direction:column;gap:6px}',
      '.ffe-tabs{display:flex;gap:4px;flex-wrap:wrap;align-items:center}',
      '.ffe-treat-hint{font-size:10px;color:var(--dsw-alias-label-secondary,#9aa8ba)}',
      '.ffe-select{cursor:pointer;border:1px solid var(--dsw-alias-border-l1,#2b394c);background:var(--dsw-alias-bg-layer-1,#18233a);color:var(--dsw-alias-label-primary,#e6edf6);border-radius:6px;padding:2px 6px;font-size:12px;font-family:inherit;max-width:150px}',
      '.ffe-drugs{display:flex;flex-direction:column;gap:2px}',
      '.ffe-drug{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 3px;border-radius:4px}',
      '.ffe-drug:hover{background:var(--dsw-alias-bg-layer-1,#18233a)}',
      '.ffe-drug-left{display:flex;flex-direction:column;min-width:0}',
      '.ffe-drug-left b{font-size:12px;font-weight:600}',
      '.ffe-drug-left small{font-size:10px;color:var(--dsw-alias-label-secondary,#9aa8ba);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.ffe-intro{font-size:11px;line-height:1.6;color:#66717f;padding:2px 8px 8px 8px;margin:-2px 0 4px;background:var(--dsw-alias-bg-layer-1,#18233a);border-radius:6px}',
      '.ffe-drug-intro{font-size:11px;line-height:1.6;color:#66717f;padding:2px 8px 6px 8px;background:var(--dsw-alias-bg-layer-1,#18233a);border-radius:6px;margin:0 0 3px}',
      '.ffe-disease-intro{font-size:11px;line-height:1.6;color:#66717f;padding:2px 8px 6px 8px;background:var(--dsw-alias-bg-layer-2,#1d2942);border-radius:6px;margin:0 0 2px}',
      '.ffe-intro b{color:var(--dsw-alias-label-primary,#e6edf7);font-weight:600}',
      '.ffe-curve{flex:0 0 auto;border:1px solid var(--dsw-alias-border-l1,#2b394c);border-radius:7px;background:var(--dsw-alias-bg-layer-1,#18233a);padding:6px 8px 4px}',
      '.ffe-curve svg{display:block;width:100%;height:64px;overflow:visible}',
      '.ffe-curve-head{display:flex;justify-content:space-between;font-size:10px;color:var(--dsw-alias-label-secondary,#9aa8ba);margin-bottom:2px}',
      '.ffe-preview{flex:0 0 auto;border:1px solid var(--dsw-alias-border-l1,#2b394c);border-radius:7px;background:var(--dsw-alias-bg-base,#0f1726);padding:8px 10px}',
      '.ffe-preview pre{margin:0;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,Consolas,monospace;font-size:11px;line-height:1.55;color:var(--dsw-alias-label-secondary,#9aa8ba)}',
      '.ffe-preview-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;font-size:11px;color:var(--dsw-alias-label-secondary,#9aa8ba)}',
      '.ffe-err{color:var(--dsw-alias-state-error,#ff6b6b);font-size:11px;flex:0 0 auto}',
      '.ffe-legacy{flex:0 0 auto;border:1px solid var(--dsw-alias-state-warn,#b8862f);border-radius:7px;background:color-mix(in srgb,var(--dsw-alias-state-warn,#b8862f) 10%,transparent);padding:6px 8px;display:flex;flex-direction:column;gap:2px;font-size:11px}',
      '.ffe-legacy b{color:var(--dsw-alias-state-warn,#d9a441);font-weight:600}',
      '.ffe-legacy span{color:var(--dsw-alias-label-secondary,#93a4bd)}',
      '.ffe-note{font-size:11px;color:var(--dsw-alias-label-secondary,#9aa8ba);flex:0 0 auto}',
      '.ffe-diseases{flex:0 0 auto;border-top:1px solid var(--dsw-alias-border-l1,#2b394c);padding-top:8px;display:flex;flex-direction:column;gap:5px}',
      '.ffe-h2{font-size:11px;color:var(--dsw-alias-label-secondary,#9aa8ba);letter-spacing:.04em}',
      '.ffe-disease{display:flex;flex-direction:column;gap:3px;padding:3px 4px;border-radius:5px}',
      '.ffe-disease.is-on{background:var(--dsw-alias-bg-layer-1,#18233a)}',
      '.ffe-dhead{display:flex;justify-content:space-between;gap:6px;align-items:baseline}',
      '.ffe-dval{font-size:10px;color:var(--dsw-alias-label-secondary,#9aa8ba);font-variant-numeric:tabular-nums}',
      '.ffe-dtrack{height:5px;border-radius:3px;background:var(--dsw-alias-bg-layer-2,#22304a);overflow:hidden}',
      '.ffe-dfill{height:100%;border-radius:3px;background:var(--dsw-alias-state-warn,#f0b35a);transition:width .25s ease}',
      '.ffe-dbtns{display:flex;gap:4px}',
      '.ffe-dbtns .ffe-btn{padding:1px 7px;font-size:11px}',
      '.ffe-settings{display:flex;flex-direction:column;gap:14px;max-width:760px;padding:4px 2px 24px}',
      '.ffe-settings h3{margin:0;font-size:14px}',
      '.ffe-settings p{margin:0;font-size:12px;line-height:1.7;color:var(--dsw-alias-label-secondary,#9aa8ba)}',
      '.ffe-settings code{font-family:ui-monospace,Consolas,monospace;font-size:11px;background:var(--dsw-alias-bg-layer-2,#22304a);padding:1px 4px;border-radius:4px}',
      '.ffe-switch-row{display:flex;align-items:center;gap:10px;font-size:12px}',
      '.ffe-switch{position:relative;width:36px;height:20px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1,#2b394c);background:var(--dsw-alias-bg-layer-2,#22304a);cursor:pointer;padding:0;flex:0 0 auto}',
      '.ffe-switch.is-on{background:var(--dsw-alias-brand-primary,#6aa8ff);border-color:var(--dsw-alias-brand-primary,#6aa8ff)}',
      '.ffe-switch i{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:left .16s ease}',
      '.ffe-switch.is-on i{left:18px}',
      '.ffe-cycle{flex:0 0 auto;border:1px solid var(--dsw-alias-border-l1,#2b394c);border-radius:7px;background:var(--dsw-alias-bg-layer-1,#18233a);padding:6px 8px;display:flex;flex-direction:column;gap:6px}',
      '.ffe-segs{display:grid;grid-template-columns:repeat(4,1fr);gap:3px}',
      '.ffe-seg{height:18px;border-radius:4px;background:var(--dsw-alias-bg-layer-2,#22304a);font-size:10px;color:var(--dsw-alias-label-secondary,#9aa8ba);display:flex;align-items:center;justify-content:center}',
      '.ffe-seg.is-on{background:var(--dsw-alias-brand-primary,#6aa8ff);color:#fff}',
      '.ffe-seg-menstrual.is-on{background:var(--dsw-alias-state-error,#ff6b6b)}',
      '.ffe-seg-ovulation.is-on{background:var(--dsw-alias-state-success,#4cd08a)}',
      '.ffe-seg-luteal.is-on{background:var(--dsw-alias-state-warn,#f0b35a);color:#1a1206}',
    ].join('')

    function ensureStyle() {
      var id = 'dsh-fatfish-endocrine-css'
      if (document.getElementById(id)) return
      var el = document.createElement('style')
      el.id = id
      el.textContent = CSS
      document.head.appendChild(el)
    }

    function call(path, init) {
      var opts = init || {}
      var headers = Object.assign({}, opts.headers || {})
      if (opts.body && !headers['content-type']) headers['content-type'] = 'application/json'
      return fetch(path, Object.assign({}, opts, { headers: headers })).then(function (res) {
        return res.json().then(function (body) {
          if (!res.ok) throw new Error((body && body.error) || ('HTTP ' + res.status))
          return body
        })
      })
    }

    function post(payload) {
      return call(API, { method: 'POST', body: JSON.stringify(payload) })
    }

    function fmt(v) {
      return Math.round(Number(v) * 10) / 10
    }

    function Spark(props) {
      var curve = props.curve || []
      var color = props.color || '#6aa8ff'
      if (!curve.length) return React.createElement('div', { style: { width: 48, height: 16 } })
      var w = 48
      var h = 16
      var d = curve.map(function (v, i) {
        var x = (i / (curve.length - 1)) * w
        var y = h - (Math.max(0, Math.min(100, v)) / 100) * h
        return (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1)
      }).join(' ')
      return React.createElement('svg', { width: w, height: h, viewBox: '0 0 ' + w + ' ' + h, 'aria-hidden': 'true' },
        React.createElement('path', { d: d, fill: 'none', stroke: color, strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', opacity: 0.85 }))
    }

    function bigCurve(item) {
      if (!item) return null
      var curve = item.curve || []
      var w = 260
      var h = 64
      var color = item.color || '#6aa8ff'
      if (!curve.length) return null
      var pts = curve.map(function (v, i) {
        var x = (i / (curve.length - 1)) * w
        var y = h - (Math.max(0, Math.min(100, v)) / 100) * h
        return x.toFixed(1) + ',' + y.toFixed(1)
      }).join(' ')
      return React.createElement('div', { className: 'ffe-curve' },
        React.createElement('div', { className: 'ffe-curve-head' },
          React.createElement('span', null, item.name + ' · ' + item.organ),
          React.createElement('span', null, '24h · 当前 ' + fmt(item.value))),
        React.createElement('svg', { viewBox: '0 0 ' + w + ' ' + h, preserveAspectRatio: 'none', 'aria-hidden': 'true' },
          React.createElement('line', { x1: 0, y1: h * 0.65, x2: w, y2: h * 0.65, stroke: 'var(--dsw-alias-border-l1,#2b394c)', strokeDasharray: '3 4', strokeWidth: 1 }),
          React.createElement('polyline', { points: pts, fill: 'none', stroke: color, strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' })))
    }

    function Panel() {
      var state = React.useState(null)
      var data = state[0]
      var setData = state[1]
      var errState = React.useState('')
      var err = errState[0]
      var setErr = errState[1]
      var selState = React.useState('cortisol')
      var sel = selState[0]
      var setSel = selState[1]
      var treatState = React.useState('hormone')
      var treat = treatState[0]
      var setTreat = treatState[1]
      var drugState = React.useState(false)
      var drugOpen = drugState[0]
      var setDrugOpen = drugState[1]
      var injState = React.useState('cortisol')
      var injSel = injState[0]
      var setInjSel = injState[1]
      var openHState = React.useState(null)
      var openH = openHState[0]
      var setOpenH = openHState[1]
      var openDState = React.useState(null)
      var openD = openDState[0]
      var setOpenD = openDState[1]
      var openZState = React.useState(null)
      var openZ = openZState[0]
      var setOpenZ = openZState[1]

      React.useEffect(function () {
        var alive = true
        function load() {
          call(API).then(function (d) {
            if (!alive) return
            setData(d)
            setErr('')
          }).catch(function (e) {
            if (alive) setErr(e && e.message ? e.message : String(e))
          })
        }
        load()
        var t = setInterval(load, 5000)
        return function () {
          alive = false
          clearInterval(t)
        }
      }, [])

      function doInject(delta) {
        act({ action: 'inject', hormone: injSel, delta: delta })
      }

      function takeDrug(id) {
        act({ action: 'drug', drug: id })
      }

      function scen(id) {
        post({ action: 'scenario', name: id }).then(function (d) {
          setData(d)
          setErr('')
        }).catch(function (e) { setErr(e.message) })
      }

      function act(payload) {
        post(payload).then(function (d) {
          setData(d)
          setErr('')
        }).catch(function (e) { setErr(e.message) })
      }

      var items = (data && data.items) || []
      var cyc = data && data.cycle
      var current = null
      for (var i = 0; i < items.length; i += 1) if (items[i].id === sel) current = items[i]

      function itemVal(id) {
        for (var j = 0; j < items.length; j += 1) if (items[j].id === id) return fmt(items[j].value)
        return '—'
      }

      return React.createElement('div', { className: 'ffe-root' },
        React.createElement('div', { className: 'ffe-head' },
          React.createElement('h2', { className: 'ffe-title' }, '肥鱼内分泌'),
          React.createElement('span', { className: 'ffe-hour' }, data ? (fmt(data.hour) + ':00') : '—')),
        data && data.legacy && data.legacy.detected
          ? React.createElement('div', { className: 'ffe-legacy' },
              React.createElement('b', null, '已接管 ' + ((data.legacy.overlap || []).length) + ' 个重合病'),
              React.createElement('span', null, '检测到 ' + data.legacy.packageName + '（' + (data.legacy.source === 'runtime' ? '运行中' : '已安装') + '）· ' + (data.legacy.takeover === 'denied' ? '已拦截其工具' : '提示词接管')))
          : null,
        React.createElement('div', { className: 'ffe-scen' },
          ((data && data.scenarios) || []).map(function (s) {
            return React.createElement('button', { key: s.id, className: 'ffe-btn', onClick: function () { scen(s.id) } }, s.label)
          })),
        React.createElement('div', { className: 'ffe-cycle' },
          React.createElement('div', { className: 'ffe-dhead' },
            React.createElement('b', null, cyc ? ('月经周期 · ' + cyc.phaseLabel) : '月经周期'),
            React.createElement('span', { className: 'ffe-dval' }, cyc ? ('第 ' + cyc.day + '/' + cyc.length + ' 天') : '—')),
          React.createElement('div', { className: 'ffe-segs' },
            PHASES.map(function (p) {
              return React.createElement('div', {
                key: p.id,
                className: 'ffe-seg ffe-seg-' + p.id + (cyc && cyc.phase === p.id ? ' is-on' : ''),
              }, p.label)
            })),
          React.createElement('div', { className: 'ffe-dhead' },
            React.createElement('span', { className: 'ffe-dval' }, '雌二醇 ' + itemVal('estradiol') + ' / 孕酮 ' + itemVal('progesterone')),
            React.createElement('div', { className: 'ffe-dbtns' },
              React.createElement('button', { className: 'ffe-btn', onClick: function () { act({ action: 'cycleAdvance', n: 1 }) } }, '+1 天'),
              React.createElement('button', { className: 'ffe-btn', onClick: function () { act({ action: 'cycleSet', day: 1 }) } }, '经期'),
              React.createElement('button', { className: 'ffe-btn', onClick: function () { act({ action: 'cycleReset' }) } }, '重置')))),
        err ? React.createElement('div', { className: 'ffe-err' }, err) : null,
        bigCurve(current),
        React.createElement('div', { className: 'ffe-list' },
          items.map(function (item) {
            return React.createElement(React.Fragment, { key: item.id },
              React.createElement('div', {
                className: 'ffe-row' + (item.id === sel ? ' is-sel' : ''),
                onClick: function () {
                  setSel(item.id)
                  setOpenH(openH === item.id ? null : item.id)
                },
              },
                React.createElement('div', { className: 'ffe-name' },
                  React.createElement('b', null, item.name),
                  React.createElement('span', null, item.organ)),
                React.createElement('div', { className: 'ffe-track' },
                  React.createElement('div', { className: 'ffe-fill', style: { width: fmt(item.value) + '%', background: item.color, opacity: 0.85 } })),
                React.createElement('div', { className: 'ffe-val' }, fmt(item.value))),
              openH === item.id
                ? React.createElement('div', { className: 'ffe-intro' }, item.intro || '—')
                : null)
          })),
        React.createElement('div', { className: 'ffe-treat' },
          React.createElement('div', { className: 'ffe-h2' }, '强行治疗'),
          React.createElement('div', { className: 'ffe-tabs' },
            React.createElement('button', { className: 'ffe-btn' + (treat === 'hormone' ? ' is-on' : ''), onClick: function () { setTreat('hormone') } }, '打激素'),
            React.createElement('button', { className: 'ffe-btn' + (treat === 'drug' ? ' is-on' : ''), onClick: function () { setTreat('drug') } }, '吃药 · ' + (((data && data.drugs) || []).length))),
          treat === 'hormone'
            ? React.createElement(React.Fragment, null,
                React.createElement('div', { className: 'ffe-tabs' },
                  React.createElement('select', { className: 'ffe-select', value: injSel, onChange: function (e) { setInjSel(e.target.value) } },
                    items.map(function (it) { return React.createElement('option', { key: it.id, value: it.id }, it.name + ' · ' + it.organ) })),
                  React.createElement('button', { className: 'ffe-btn', onClick: function () { doInject(20) } }, '注射 +20'),
                  React.createElement('button', { className: 'ffe-btn', onClick: function () { doInject(-20) } }, '抑制 −20')),
                React.createElement('div', { className: 'ffe-treat-hint' }, '急救：只拉数值、不改变疾病，会按 tau 回落'))
            : React.createElement('div', { className: 'ffe-drugs' },
                React.createElement('button', { className: 'ffe-btn', onClick: function () { setDrugOpen(!drugOpen) } }, (drugOpen ? '▾ ' : '▸ ') + '药物 · ' + (((data && data.drugs) || []).length) + ' 种'),
                drugOpen
                  ? ((data && data.drugs) || []).map(function (d) {
                      var effects = Object.keys(d.effects).map(function (h) {
                        var nm = h
                        for (var k = 0; k < items.length; k += 1) if (items[k].id === h) nm = items[k].name
                        return nm + (d.effects[h] > 0 ? '+' : '') + d.effects[h]
                      }).join(' ')
                      var reliefName = ''
                      if (d.relief) {
                        var ds = (data && data.diseases) || []
                        for (var q = 0; q < ds.length; q += 1) if (ds[q].slug === d.relief.slug) reliefName = ds[q].name
                      }
                      return React.createElement(React.Fragment, { key: d.id },
                        React.createElement('div', {
                          className: 'ffe-drug',
                          onClick: function () { setOpenD(openD === d.id ? null : d.id) },
                        },
                          React.createElement('div', { className: 'ffe-drug-left' },
                            React.createElement('b', null, d.name),
                            React.createElement('small', null, d.note + ' · ' + effects + (reliefName ? ' · 缓解' + reliefName : ''))),
                          React.createElement('button', {
                            className: 'ffe-btn',
                            onClick: function (e) { e.stopPropagation(); takeDrug(d.id) },
                          }, '吃')),
                        openD === d.id
                          ? React.createElement('div', { className: 'ffe-drug-intro' }, d.intro || '—')
                          : null)
                    })
                  : null)),
        React.createElement('div', { className: 'ffe-diseases' },
          React.createElement('div', { className: 'ffe-h2' }, '内置疾病 · 17'),
          ((data && data.diseases) || []).map(function (d) {
            return React.createElement(React.Fragment, { key: d.slug },
              React.createElement('div', {
                className: 'ffe-disease' + (d.active ? ' is-on' : '') + (openZ === d.slug ? ' is-open' : ''),
                onClick: function () { setOpenZ(openZ === d.slug ? null : d.slug) },
              },
                React.createElement('div', { className: 'ffe-dhead' },
                  React.createElement('b', null, d.name),
                  React.createElement('span', { className: 'ffe-dval' }, d.active ? (d.severity + '%' + (d.curing ? ' 痊愈中' : '')) : '未发病')),
                React.createElement('div', { className: 'ffe-dtrack' },
                  React.createElement('div', { className: 'ffe-dfill', style: { width: d.severity + '%' } })),
                React.createElement('div', { className: 'ffe-dbtns' },
                  React.createElement('button', { className: 'ffe-btn', onClick: function (e) { e.stopPropagation(); act({ action: 'trigger', disease: d.slug }) } }, '发病'),
                  React.createElement('button', { className: 'ffe-btn', onClick: function (e) { e.stopPropagation(); act({ action: 'cure', disease: d.slug }) } }, '痊愈'),
                  d.reliefs && d.reliefs.length ? React.createElement('button', { className: 'ffe-btn', onClick: function (e) { e.stopPropagation(); act({ action: 'relief', disease: d.slug, relief: d.reliefs[0].id }) } }, '缓解') : null)),
              openZ === d.slug
                ? React.createElement('div', { className: 'ffe-disease-intro' }, d.intro || '—')
                : null)
          })),
        React.createElement('div', { className: 'ffe-preview' },
          React.createElement('div', { className: 'ffe-preview-head' },
            React.createElement('span', null, data && data.settings && data.settings.injectPrompt ? '提示词注入：开' : '提示词注入：关（预览）'),
            React.createElement('span', null, '只改语气，不改规则')),
          React.createElement('pre', null, (data && data.preview) || '…')),
        React.createElement('div', { className: 'ffe-note' },
          '默认不注入提示词。开关在 设置 → 肥鱼内分泌；改完重载插件生效。'))
    }

    function SettingsPage() {
      var state = React.useState(null)
      var data = state[0]
      var setData = state[1]
      var errState = React.useState('')
      var err = errState[0]
      var setErr = errState[1]

      React.useEffect(function () {
        var alive = true
        call(API).then(function (d) { if (alive) setData(d) }).catch(function (e) { if (alive) setErr(e.message) })
        return function () { alive = false }
      }, [])

      function toggle() {
        var next = !(data && data.settings && data.settings.injectPrompt)
        post({ action: 'settings', injectPrompt: next }).then(function (d) {
          setData(d)
          setErr('')
        }).catch(function (e) { setErr(e.message) })
      }

      var on = Boolean(data && data.settings && data.settings.injectPrompt)
      return React.createElement('div', { className: 'ffe-settings' },
        React.createElement('h3', null, '肥鱼内分泌'),
        React.createElement('p', null, '14 个腺体激素按昼夜节律起伏，卵巢的雌二醇/孕酮随 28 天月经周期变化；另有事件脉冲（熬夜、惊吓、饱食）与 17 个内置疾病。面板在右侧栏；点右上角「内分泌」或 设置 → 肥鱼内分泌 打开。'),
        React.createElement('div', { className: 'ffe-switch-row' },
          React.createElement('button', {
            className: 'ffe-switch' + (on ? ' is-on' : ''),
            role: 'switch',
            'aria-checked': on,
            onClick: toggle,
            title: on ? '关闭注入' : '打开注入',
          }, React.createElement('i')),
          React.createElement('span', null, on ? '提示词注入：开' : '提示词注入：关（默认）')),
        React.createElement('p', null, '打开后，每轮把当前激素状态作为一段「仅影响语气与风格」注入系统提示词；拒绝、权限、不可逆动作的判定不读取这段。改完需重载插件（或重启 App）生效。'),
        err ? React.createElement('div', { className: 'ffe-err' }, err) : null,
        React.createElement('div', { className: 'ffe-preview' },
          React.createElement('div', { className: 'ffe-preview-head' },
            React.createElement('span', null, '现在会注入的内容（预览）'),
            React.createElement('span', null, '只读')),
          React.createElement('pre', null, (data && data.preview) || '…')))
    }

    function TabTitle() {
      return React.createElement('span', null, '肥鱼内分泌')
    }

    function HeaderButton(props) {
      return React.createElement('button', {
        type: 'button',
        className: 'ffe-btn',
        title: '打开肥鱼内分泌面板',
        onClick: props.open || props.onClick,
      }, '内分泌')
    }

    exports.apply = function (ctx) {
      ensureStyle()

      var rightBar = ctx.sidebarRight || (typeof ctx.get === 'function' ? ctx.get('sidebarRight') : null)
      var tabTypes = ctx.sidebarRightTabs || (typeof ctx.get === 'function' ? ctx.get('sidebarRightTabs') : null)

      function openPanel() {
        if (!rightBar || typeof rightBar.openTab !== 'function') throw new Error('right sidebar unavailable')
        rightBar.openTab(TAB_KIND, { params: {} })
      }

      ctx.slots.inject('conversation.session.header.actions', function () {
        return ctx.slots.register({
          name: 'conversation.session.header.actions',
          id: 'fatfish-endocrine',
          order: 32,
          label: function () { return '内分泌' },
          inject: function () { return { open: openPanel } },
        }, HeaderButton)
      })

      ctx.slots.inject('settings.section', function () {
        return ctx.slots.register({
          name: 'settings.section',
          id: 'fatfish-endocrine',
          order: 37,
          label: function () { return '肥鱼内分泌' },
        }, SettingsPage)
      })

      if (tabTypes && typeof tabTypes.register === 'function') {
        ctx.effect(function () {
          return tabTypes.register({
            id: TAB_ID,
            kind: TAB_KIND,
            priority: 'builtin',
            title: function () { return '肥鱼内分泌' },
          })
        }, 'fatfish-endocrine: tab type')

        ctx.slots.inject('sidebar.right.pane.tab', function () {
          return ctx.slots.register({ name: 'sidebar.right.pane.tab', key: TAB_ID }, Panel)
        })

        ctx.slots.inject('sidebar.right.pane.tab.title', function () {
          return ctx.slots.register({ name: 'sidebar.right.pane.tab.title', key: TAB_ID }, TabTitle)
        })
      } else {
        console.warn('[dsh-fatfish-endocrine] sidebar tab types unavailable: the panel stays closed')
      }
    }

    return module.exports
  },
})
