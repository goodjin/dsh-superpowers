window.__ModuleLoader__.load({
  id: '@goodjin2/dsh-superpowers',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })
    const jsxRuntime = require('react/jsx-runtime')
    const React = require('react')

    // Mirror lib/delegable-skills.js — the browser bundle cannot import that module.
    const SKILLS = [
      'brainstorming',
      'diagnosing-superpowers',
      'dispatching-parallel-agents',
      'executing-plans',
      'finishing-a-development-branch',
      'receiving-code-review',
      'requesting-code-review',
      'subagent-driven-development',
      'systematic-debugging',
      'test-driven-development',
      'using-git-worktrees',
      'using-superpowers',
      'verification-before-completion',
      'writing-plans',
      'writing-skills',
    ]

    const INHERIT = '__sp_follow_default__'
    const REUSE_PARENT = '__sp_use_parent_session__'

    /**
     * One read/write round trip to the Host over the /api/superpowers route.
     *
     * `rpc.call` resolves with the RPC RESULT ENVELOPE, not with the handler's
     * return value: on success that envelope is `{ok: true, value: <return>}`,
     * on failure `{ok: false, error: {...}}`. An earlier revision handed the
     * envelope straight back to its callers, so `settings.skillModels` was
     * always undefined and the option list was an object where an array was
     * expected. The section rendered blank with no error, which is what that
     * looked like from the outside.
     */
    async function call(ctx, endpoint, value) {
      const result = await ctx.connection.rpc.call(
        '/api',
        'superpowers',
        value === undefined ? { endpoint } : { endpoint, value },
      )
      if (result === null || typeof result !== 'object') {
        throw new Error(`superpowers: ${endpoint} returned ${String(result)}, not an RPC result`)
      }
      if (result.ok !== true) {
        throw new Error(`superpowers: ${endpoint} failed: ${result.error?.message ?? JSON.stringify(result.error)}`)
      }
      return result.value
    }

    const h = React.createElement

    /**
     * A scoped stylesheet, because this section's elements carry their own class
     * names and no shipped stylesheet defines them. Every rule is nested under
     * `.spx` so nothing here can reach the rest of the settings panel.
     *
     * The layout is a two-column grid rather than flexbox: a grid column cannot
     * be collapsed by a long label, so the control keeps a fixed width and every
     * row lines up the same way.
     */
    const STYLE = `
      .spx { display: flex; flex-direction: column; gap: 14px; width: 100%; padding: 6px 0 10px; }
      .spx-row { display: grid; grid-template-columns: minmax(0, 1fr) 280px; align-items: center; gap: 24px; padding: 5px 0; }
      .spx-row > label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.5; }
      .spx-row > select { width: 100%; min-width: 0; height: 32px; padding: 0 10px; border-radius: 6px; }
      .spx-rule { width: 100%; margin: 12px 0; opacity: .2; }
      .spx-hint { margin: 0 0 2px; opacity: .7; line-height: 1.5; }
      .spx-error { margin: 0; color: #e5534b; white-space: pre-wrap; font-size: 12px; line-height: 1.5; }
      .spx-health { display: flex; align-items: flex-start; gap: 8px; padding: 8px 10px; border-radius: 8px; font-size: 12px; line-height: 1.6; }
      .spx-health-dot { flex: 0 0 auto; font-weight: 700; }
      .spx-health-ok { background: rgba(46, 160, 67, .12); }
      .spx-health-bad { background: rgba(229, 83, 75, .14); }
      .spx-health-unknown { background: rgba(127, 127, 127, .16); }
      .spx-health-item { margin-left: 6px; opacity: .9; }
      @media (max-width: 640px) { .spx-row { grid-template-columns: 1fr; gap: 8px; } }
    `

    /**
     * Insert the stylesheet once, on the document, if it is not already there.
     * A missing `document` is a non-event: the browser half only ever runs in
     * one, and a missing head means nothing useful is on screen anyway.
     */
    function ensureStyles() {
      if (typeof document === 'undefined' || document.head === null) return
      if (document.getElementById('dsh-superpowers-style') !== null) return
      const tag = document.createElement('style')
      tag.id = 'dsh-superpowers-style'
      tag.textContent = STYLE
      document.head.appendChild(tag)
    }

    /**
     * A labelled dropdown over `options`, plus the inherit option.
     *
     * The prop is `onPick`, NOT `onChange`, and the handler is wired as
     * `onChange: onSelect` on the <select>. An earlier revision destructured a
     * prop literally called `onChange` and then passed that same name to the
     * <select>, so React handed the parent's callback the raw change EVENT
     * instead of a route. The event went into the settings payload, and
     * serialising it for the Host walked into the <option> DOM node and its
     * React internals: "Converting circular structure to JSON".
     */
    function isReuseParent(route) {
      return route !== null
        && typeof route === 'object'
        && route.provider === REUSE_PARENT
        && route.model === REUSE_PARENT
    }

    function routeSelectValue(route, showFollowDefault) {
      if (showFollowDefault) {
        if (route === null) return INHERIT
        if (isReuseParent(route)) return REUSE_PARENT
        return `${route.provider}/${route.model}`
      }
      if (route === null || isReuseParent(route)) return REUSE_PARENT
      return `${route.provider}/${route.model}`
    }

    /**
     * @param {{label: string, value: {provider: string, model: string} | null, options: any[], onPick: (route: any) => void, showFollowDefault?: boolean}} props
     */
    function RouteSelect(props) {
      const { label, value, options, onPick, showFollowDefault = true } = props
      const items = [{ provider: '', model: '' }, ...options]
      const current = routeSelectValue(value, showFollowDefault)
      const onSelect = (event) => {
        const picked = event.target.value
        if (picked === INHERIT) {
          onPick(null)
          return
        }
        if (picked === REUSE_PARENT) {
          onPick({ provider: REUSE_PARENT, model: REUSE_PARENT })
          return
        }
        const found = items.find((option) => `${option.provider}/${option.model}` === picked)
        onPick(found === undefined ? null : { provider: found.provider, model: found.model })
      }
      return h(
        'div',
        { className: 'spx-row' },
        h('label', { className: 'spx-label', title: label }, label),
        h(
          'select',
          { className: 'spx-select', value: current, onChange: onSelect },
          ...(showFollowDefault ? [h('option', { value: INHERIT }, '跟随默认')] : []),
          h('option', { value: REUSE_PARENT }, '复用主会话模型'),
          ...items
            .filter((option) => option.provider !== '')
            .map((option) => h(
              'option',
              { key: `${option.provider}/${option.model}`, value: `${option.provider}/${option.model}` },
              // Display names, falling back to the wire ids the stored route keeps.
              // The VALUE stays the wire pair: settings persist provider/model ids,
              // and delegation spawns by them — only the label is human wording.
              `${option.providerName ?? option.provider} · ${option.name ?? option.model}`,
            )),
        ),
      )
    }

    function Section(props) {
      const { ctx } = props
      const [state, setState] = React.useState({ loaded: false, value: null, options: [], diag: null, error: null })
      const [saving, setSaving] = React.useState(false)

      React.useEffect(() => {
        let live = true
        Promise.all([call(ctx, 'delegation.read'), call(ctx, 'modelOptions'), call(ctx, 'diagnostics')]).then(
          ([value, options, diag]) => {
            if (live) setState({ loaded: true, value, options, diag, error: null })
          },
          (error) => {
            if (live) setState({ loaded: false, value: null, options: [], diag: null, error: String(error) })
          },
        )
        return () => {
          live = false
        }
      }, [ctx])

      if (state.error !== null) {
        return h('div', { className: 'spx' }, h('p', { className: 'spx-error' }, `无法读取 superpowers 分档设置：${state.error}`))
      }
      if (!state.loaded) return h('div', { className: 'spx' }, h('p', { className: 'spx-hint' }, '正在加载…'))

      // Both are Host-supplied, so both are checked rather than assumed: a
      // malformed reply must render an empty section, never a blank one.
      const value = state.value !== null && typeof state.value === 'object' ? state.value : {}
      const skillModels = value.skillModels !== null && typeof value.skillModels === 'object' ? value.skillModels : {}
      const optionList = Array.isArray(state.options) ? state.options : []

      const apply = async (next) => {
        setSaving(true)
        try {
          const saved = await call(ctx, 'delegation.write', next)
          setState((prior) => ({ ...prior, value: saved, error: null }))
        } catch (error) {
          setState((prior) => ({ ...prior, error: String(error) }))
        } finally {
          setSaving(false)
        }
      }

      const setSkill = (skill, route) => {
        const next = { ...skillModels }
        if (route === null) delete next[skill]
        else next[skill] = route
        return apply({ skillModels: next })
      }

      const otherRowValue = (() => {
        if (typeof value.defaultProvider !== 'string' || typeof value.defaultModel !== 'string') return null
        return { provider: value.defaultProvider, model: value.defaultModel }
      })()

      return h(
        'div',
        {},
        h(HealthLine, { diag: state.diag }),
        h('p', { className: 'spx-hint' }, saving ? '保存中…' : '每个技能可以单独指定子代理使用的模型。'),
        ...SKILLS.map((skill) => h(RouteSelect, {
          key: skill,
          label: skill,
          value: skillModels[skill] ?? null,
          options: optionList,
          onPick: (route) => void setSkill(skill, route),
        })),
        h('hr', { className: 'spx-rule' }),
        h(RouteSelect, {
          label: '其他子代理使用的模型',
          value: otherRowValue,
          options: optionList,
          showFollowDefault: false,
          onPick: (route) => void apply(route === null
            ? { defaultProvider: undefined, defaultModel: undefined }
            : { defaultProvider: route.provider, defaultModel: route.model }),
        }),
      )
    }

    /**
     * Grey out the official model picker inside a child session.
     *
     * 0.3 shows that picker on continuable children, so the name is already on
     * the button and a second label on the left would only repeat it. The route
     * was fixed when the child was dispatched: picking another row does not
     * change the model that actually runs. The button is forced disabled, and
     * put back if this stops being a child session. Main sessions are untouched.
     */
    const CHILD_MODEL_LOCK = 'data-spx-model-lock'
    const CHILD_MODEL_NOTE = '子会话的模型在派出时已经定好，这里不能改'

    function currentChildSession(ctx) {
      const node = document.querySelector('[data-conversation-session]')
      const sessionId = node?.getAttribute('data-conversation-session') ?? ''
      if (sessionId === '' || typeof ctx.sessions?.subagentAddress !== 'function') return false
      return ctx.sessions.subagentAddress(sessionId) !== undefined
    }

    function composerModelButtons() {
      const buttons = []
      for (const seat of document.querySelectorAll('[data-composer-seat]')) {
        for (const button of seat.querySelectorAll('button[aria-haspopup="menu"]')) buttons.push(button)
      }
      return buttons
    }

    function lockChildModelPicker(ctx) {
      const child = currentChildSession(ctx)
      for (const button of composerModelButtons()) {
        if (!child) {
          if (!button.hasAttribute(CHILD_MODEL_LOCK)) continue
          // 同值写入也会产生属性变更记录并再次触发 MutationObserver，
          // 所以只在状态确实不同时才写。
          if (button.disabled) button.disabled = false
          button.removeAttribute(CHILD_MODEL_LOCK)
          const previous = button.getAttribute('data-spx-title')
          button.removeAttribute('data-spx-title')
          if (previous !== null && button.title !== previous) button.title = previous
          continue
        }
        if (!button.hasAttribute('data-spx-title')) button.setAttribute('data-spx-title', button.title ?? '')
        if (!button.disabled) button.disabled = true
        if (button.title !== CHILD_MODEL_NOTE) button.title = CHILD_MODEL_NOTE
        if (!button.hasAttribute(CHILD_MODEL_LOCK)) button.setAttribute(CHILD_MODEL_LOCK, '')
      }
    }

    function installChildModelLock(ctx) {
      if (typeof document === 'undefined' || document.body == null) return
      const run = () => {
        try { lockChildModelPicker(ctx) } catch { /* 认不出按钮就保持原样，不拖垮输入框 */ }
      }
      const observer = new MutationObserver(run)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-conversation-session', 'disabled', 'aria-haspopup'],
      })
      run()
    }

    /**
     * The health line at the top of the settings section.
     *
     * This plugin's characteristic failure mode is silent: when a DSH upgrade
     * moves an internal API, nothing throws, the server still boots, and the
     * feature simply stops existing. A user cannot tell "the model I set is
     * being ignored" from "the model I set was never read". So the host's
     * diagnostics are shown here, in the one place the user already opens
     * after an upgrade, instead of in a log nobody reads.
     *
     * A missing or malformed report renders as unknown rather than as success —
     * "cannot tell" must never look like "working".
     */
    function HealthLine(props) {
      const { diag } = props
      if (diag === null || typeof diag !== 'object' || !Array.isArray(diag.checks)) {
        return h(
          'div',
          { className: 'spx-health spx-health-unknown' },
          h('span', { className: 'spx-health-dot' }, '?'),
          h('span', null, '自检没跑起来：插件和主机的通信可能已经断了，下面这些设置未必生效。'),
        )
      }
      const failed = diag.checks.filter((check) => check?.ok !== true)
      if (failed.length === 0) {
        return h(
          'div',
          { className: 'spx-health spx-health-ok' },
          h('span', { className: 'spx-health-dot' }, '✓'),
          h('span', null, `自检通过（${diag.checks.length} 项），下面的配置已生效。`),
        )
      }
      return h(
        'div',
        { className: 'spx-health spx-health-bad' },
        h('span', { className: 'spx-health-dot' }, '!'),
        h(
          'div',
          null,
          h('div', null, `自检发现 ${failed.length} 项异常，DSH 升级可能改了内部接口：`),
          ...failed.map((check) =>
            h('div', { key: check.name, className: 'spx-health-item' }, `· ${check.detail}`),
          ),
        ),
      )
    }

    const inject = ['slots', 'connection', 'sessions']

    /**
     * One slot registration, guarded on its own.
     *
     * The activation precheck runs apply() against a fully degraded renderer
     * where every declared service's method call throws — and `slots.inject`
     * is exactly such a method call. Without a guard the throw pierces apply,
     * the whole row fails to activate, and BOTH pieces vanish. Guarded per
     * slot instead: a broken slot host degrades to that one piece missing
     * (settings section, or the subagent label) while the other still mounts.
     *
     * Diagnostics go through console.error on purpose: the renderer sandbox has
     * no `process.stderr`, and console.* always exists.
     */
    function guardedSlotInject(ctx, slotName, register) {
      try {
        ctx.slots.inject(slotName, register)
      } catch (error) {
        console.error(`[superpowers] 插槽 ${slotName} 未注册（插槽服务不可用，只影响这一块）：`
          + (error instanceof Error ? error.message : String(error)))
      }
    }

    function apply(ctx) {
      ensureStyles()
      guardedSlotInject(ctx, 'settings.section', () => {
        return ctx.slots.register({
          name: 'settings.section',
          id: 'superpowers',
          order: 30,
          label: () => 'Superpowers',
          // No `inject` here on purpose. The shipped occupants pass a FUNCTION
          // that builds the injected face; an earlier revision of this row passed
          // an array, and a slot whose inject it cannot resolve leaves its body
          // unmounted — the nav entry still appears, the panel renders empty.
          // This component already closes over `ctx`, so it needs nothing from the
          // slot's owner props and nothing from an inject face.
        }, () => h(Section, { ctx }))
      })

      // 子会话的模型名已经在官方选择按钮上。左边不再另画一份；按钮本身改成不能点。
      try { installChildModelLock(ctx) } catch (error) {
        console.error(`[superpowers] 子会话模型按钮未能锁定：${error instanceof Error ? error.message : String(error)}`)
      }
    }

    exports.apply = apply
    exports.inject = inject
    exports.name = 'superpowers-client'
    return module.exports
  },
})
