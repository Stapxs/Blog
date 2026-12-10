/* ============================================================
 * 首访欢迎
 * ============================================================ */

import { play } from './scramble';
import { track } from './analytics';
import { syncOverlaySize } from './overlay';
import {
    applyCursorPref,
    applyPixelFontPref,
    applyThemePref,
    cursorOn,
    motionOk,
    pixelFontOn,
    readThemePref,
    textMotionOk,
    writeMotionPref,
    type SwitchPref,
    type ThemePref,
} from './settings';

const STORAGE_KEY = 'cookie-consent';
/** 授权记录版本：升级后 +1 */
const CONSENT_VERSION = 1;

export type ConsentLevel = 'all' | 'essential';

interface ConsentRecord {
    v: number;
    level: ConsentLevel;
    at: number;
    /** 在 GPC 开启时做出的明确选择，可覆盖 GPC 信号 */
    gpcOverride?: boolean;
}

declare global {
    interface Window {
        __bootPending?: boolean;
        __bootPlayed?: boolean;
    }
    interface Navigator {
        readonly globalPrivacyControl?: boolean;
    }
}

const gateEl = () => document.getElementById('welcome-gate');

let detachGateResize: (() => void) | null = null;

function stopGateResize() {
    detachGateResize?.();
    detachGateResize = null;
}

/** 读取授权记录；缺失 / 损坏 / 版本过旧都视为未授权 */
export function readConsent(): ConsentRecord | null {
    let raw: string | null = null;
    try {
        raw = localStorage.getItem(STORAGE_KEY);
    } catch {
        /* 隐私模式等场景：当作未授权 */
    }
    if (!raw) return null;
    try {
        const rec = JSON.parse(raw) as Partial<ConsentRecord>;
        if (
            rec &&
            typeof rec.v === 'number' &&
            rec.v >= CONSENT_VERSION &&
            (rec.level === 'all' || rec.level === 'essential')
        ) {
            return rec as ConsentRecord;
        }
    } catch {
        /* 损坏记录当作未授权 */
    }
    return null;
}

/** Global Privacy Control：浏览器发出退出追踪信号时为 true */
function gpcEnabled(): boolean {
    return navigator.globalPrivacyControl === true;
}

/** GPC 首访（无授权记录）：GPC 信号本身即「仅必要」授权，
 *  隐藏 cookie 授权卡并自动确认，只留基本设置卡 */
function gpcHidesCookieCard(): boolean {
    return gpcEnabled() && readConsent() === null;
}

/** 生效授权：GPC 开启时视为「仅必要」，除非用户在本站明确选择过 */
function effectiveConsent(): ConsentRecord | null {
    const rec = readConsent();
    if (gpcEnabled() && rec?.gpcOverride !== true) {
        return { v: CONSENT_VERSION, level: 'essential', at: 0 };
    }
    return rec;
}

function writeConsent(level: ConsentLevel) {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                v: CONSENT_VERSION,
                level,
                at: Date.now(),
                gpcOverride: gpcEnabled(),
            } satisfies ConsentRecord),
        );
    } catch {
        /* 写不进去就算了 */
    }
}

/* ============ umami 动态注入 ============ */

function loadAnalytics() {
    if (!import.meta.env.PROD) return;
    if (document.querySelector('script[data-umami]')) return;
    const env = import.meta.env as Record<string, string | undefined>;
    const s = document.createElement('script');
    s.defer = true;
    s.src = env.PUBLIC_UMAMI_SRC ?? 'https://status.stapxs.cn/script.js';
    s.dataset.websiteId =
        env.PUBLIC_UMAMI_ID ?? 'd8f1b578-64ec-4b37-a67e-839c93af9efd';
    s.dataset.domains = 'blog.stapxs.cn';
    s.setAttribute('data-umami', '');
    document.head.appendChild(s);
}


let lastFocus: HTMLElement | null = null;

function scrambleIn() {
    const els = document.querySelectorAll<HTMLElement>('[data-gate-scramble]');
    els.forEach((el, i) => {
        el.classList.add('in');
        if (!textMotionOk()) return;
        const len = (el.textContent ?? '').length;
        play(el, {
            duration: Math.min(1400, Math.max(600, 420 + len * 7)),
            delay: 120 + i * 260,
        });
    });
}

/* ============ 基本设置 ============ */

const SETTING_GROUPS: Array<{
    ds: string;
    attr: string;
    read: () => string;
}> = [
    {
        ds: 'gateMotion',
        attr: 'gate-motion',
        read: () => (textMotionOk() ? 'on' : 'off'),
    },
    { ds: 'gateTheme', attr: 'gate-theme', read: readThemePref },
    {
        ds: 'gateCursor',
        attr: 'gate-cursor',
        read: () => (cursorOn() ? 'on' : 'off'),
    },
    {
        ds: 'gateFont',
        attr: 'gate-font',
        read: () => (pixelFontOn() ? 'on' : 'off'),
    },
];

const asSwitch = (v: string): SwitchPref => (v === 'off' ? 'off' : 'on');
const SETTING_APPLY: Record<string, (value: string) => void> = {
    'gate-theme': (v) => applyThemePref(v as ThemePref),
    'gate-motion': (v) => writeMotionPref(asSwitch(v)),
    'gate-cursor': (v) => applyCursorPref(asSwitch(v)),
    'gate-font': (v) => applyPixelFontPref(asSwitch(v)),
};

const toDsKey = (attr: string) =>
    attr.replace(/-([a-z])/g, (_m, c) => c.toUpperCase());

function syncSettingsUI() {
    const gate = gateEl();
    if (!gate) return;
    for (const g of SETTING_GROUPS) {
        const value = g.read();
        gate.querySelectorAll<HTMLElement>(`[data-${g.attr}]`).forEach((b) => {
            const on = b.dataset[g.ds] === value;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', String(on));
        });
    }
}

/** GPC 首访时自动确认的 cookie 卡（写入记录的时机在关窗时） */
let gpcAutoCookie = false;

function openGate() {
    const gate = gateEl();
    if (!gate) return;
    const root = document.documentElement;
    if (!root.classList.contains('gate-open')) {
        lastFocus = document.activeElement as HTMLElement | null;
        root.classList.add('gate-open');
    }
    const gpcCookie = gpcHidesCookieCard();
    document.documentElement.classList.toggle('gate-gpc', gpcCookie);
    const view = gate.querySelector<HTMLElement>('.gateView');
    if (view) {
        stopGateResize();
        detachGateResize = syncOverlaySize(gate, view);
    }
    document.body.style.overflow = 'hidden';
    resetConfirmState();
    /* GPC 首访：cookie 卡隐藏，直接视作已按「仅必要」授权 */
    gpcAutoCookie = gpcCookie;
    confirmed.cookie = gpcCookie;
    syncSettingsUI();
    gate
        .querySelector<HTMLElement>(
            gpcCookie
                ? '[data-gate-settings-ok]'
                : '[data-gate-accept]',
        )
        ?.focus();
    scrambleIn();
}

type GateCard = 'cookie' | 'settings';

const confirmed: Record<GateCard, boolean> = {
    cookie: false,
    settings: false,
};

const CARD_SEL: Record<GateCard, string> = {
    cookie: '[data-gate-card="cookie"]',
    settings: '[data-gate-card="settings"]',
};

function resetConfirmState() {
    confirmed.cookie = false;
    confirmed.settings = false;
    gateEl()
        ?.querySelectorAll('[data-gate-card].done')
        .forEach((el) => el.classList.remove('done'));
}

function markCardDone(card: GateCard, note: string) {
    confirmed[card] = true;
    const gate = gateEl();
    const cardEl = gate?.querySelector<HTMLElement>(CARD_SEL[card]);
    if (cardEl) {
        cardEl.classList.add('done');
        const noteEl = cardEl.querySelector<HTMLElement>(
            '[data-gate-done-note]',
        );
        if (noteEl) {
            noteEl.textContent = note;
            if (textMotionOk()) play(noteEl, { duration: 500 });
        }
    }
    const other: GateCard = card === 'cookie' ? 'settings' : 'cookie';
    if (!confirmed[other]) {
        const otherEl = gate?.querySelector<HTMLElement>(CARD_SEL[other]);
        otherEl
            ?.querySelector<HTMLElement>(
                other === 'settings'
                    ? '[data-gate-settings-ok]'
                    : '[data-gate-accept]',
            )
            ?.focus();
    }
}

function confirmCookie(level: ConsentLevel) {
    writeConsent(level);
    if (level === 'all') loadAnalytics();
    track('cookie_consent', { level });
    markCardDone(
        'cookie',
        level === 'all' ? '[ok] 已授权：全部允许' : '[ok] 已授权：仅保留必要',
    );
    tryClose();
}

function confirmSettings() {
    markCardDone('settings', '[ok] 设置已确认');
    tryClose();
}

function tryClose() {
    if (confirmed.cookie && confirmed.settings) closeGate();
}

function closeGate() {
    const gate = gateEl();
    const root = document.documentElement;

    /* GPC 首访关窗：补落一条「仅必要」授权记录，之后不再弹首访窗口 */
    if (gpcAutoCookie && !readConsent()) writeConsent('essential');
    gpcAutoCookie = false;

    const runBootNow =
        window.__bootPending === true &&
        textMotionOk() &&
        typeof runBoot === 'function';
    window.__bootPending = false;
    if (runBootNow) {
        window.__bootPlayed = true;
        root.classList.add('boot');
    }

    let finished = false;
    const finish = () => {
        if (finished) return;
        finished = true;
        root.classList.remove('gate-open');
        gate?.classList.remove('closing');
        document.body.style.overflow = '';
        stopGateResize();
        lastFocus?.focus?.();
        lastFocus = null;
        if (runBootNow) runBoot?.();
    };

    if (gate && motionOk()) {
        gate.classList.add('closing');
        gate.addEventListener('animationend', finish, { once: true });
        /* 兜底：动画事件没触发也不能把人锁在空门里 */
        window.setTimeout(finish, 400);
    } else {
        finish();
    }
}

/* ============ 状态同步 ============ */

function syncGate() {
    /* 窗口是否弹由「有没有授权记录」决定；GPC 只影响 cookie 卡的
     * 显隐与生效授权级别（effectiveConsent），不再整个吞掉首访窗口 */
    if (readConsent()) {
        document.documentElement.classList.remove('gate-open');
        document.documentElement.classList.remove('gate-gpc');
        document.body.style.overflow = '';
        gateEl()?.classList.remove('closing');
        stopGateResize();
    } else {
        openGate();
    }
}

/* ============ 对外初始化 ============ */

let runBoot: (() => void) | null = null;

export function initWelcomeGate(boot: () => void) {
    runBoot = boot;

    if (effectiveConsent()?.level === 'all') loadAnalytics();

    syncGate();

    document.addEventListener('click', (e) => {
        const el = e.target as HTMLElement | null;
        if (!el?.closest) return;
        if (el.closest('[data-gate-accept]')) {
            confirmCookie('all');
            return;
        }
        if (el.closest('[data-gate-essential]')) {
            confirmCookie('essential');
            return;
        }
        if (el.closest('[data-gate-settings-ok]')) {
            confirmSettings();
            return;
        }
        for (const attr of Object.keys(SETTING_APPLY)) {
            const btn = el.closest<HTMLElement>(`[data-${attr}]`);
            if (!btn) continue;
            const value = btn.dataset[toDsKey(attr)] ?? '';
            SETTING_APPLY[attr]?.(value);
            track('setting_change', {
                key: attr.replace('gate-', ''),
                value,
            });
            syncSettingsUI();
            return;
        }
        if (el.closest('#settings-toggle')) {
            e.preventDefault();
            openGate();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        const root = document.documentElement;
        if (!root.classList.contains('gate-open')) return;
        const gate = gateEl();
        if (!gate) return;
        const focusables = Array.from(
            gate.querySelectorAll<HTMLElement>(
                'button, [href], input, select, textarea',
            ),
        ).filter(
            (f) =>
                !f.hasAttribute('disabled') &&
                /* 排除 GPC 隐藏掉的 cookie 卡里的按钮（display:none
                 * 不在布局中，否则焦点陷阱会把 Tab 按死在空按钮上） */
                f.offsetParent !== null,
        );
        if (focusables.length === 0) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        const active = document.activeElement as HTMLElement | null;
        if (e.shiftKey && (!active || active === first || !gate.contains(active))) {
            e.preventDefault();
            last.focus();
        } else if (
            !e.shiftKey &&
            (!active || active === last || !gate.contains(active))
        ) {
            e.preventDefault();
            first.focus();
        }
    });

    /* 供其他模块 */
    window.addEventListener('welcome-gate-open', openGate);
    document.addEventListener('astro:after-swap', syncGate);
}
