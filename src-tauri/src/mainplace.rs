//! The main window remembers where it was: its monitor, place, size and whether it was maximized (setting `window.main`).
//!
//! - Saved: the OUTER rectangle in physical pixels (position) and logical pixels (size, so it means the same on a monitor with another scale), the maximized flag
//!   and the monitor it was on (work area and scale). Written [`popout::SAVE_DEBOUNCE`] after the last move or resize, when the close button hides the window to the
//!   tray, and at exit. Minimized, full-screen, hidden and parked (ghost.rs) windows are never recorded; while the window is maximized the last NORMAL rectangle stays,
//!   so un-maximizing goes back to it.
//! - Restored: once, in `shell::show_main` before the first show (no visible jump). The saved rectangle is used while at least half of it is on a connected monitor
//!   (clamped into its work area, resized like a pop-out: `popout::saved_rect`); a monitor that is gone means the default place on the primary monitor, as before.
//!   Linux/Wayland cannot place a window: there only the size and the maximized flag are restored and saved.
//! - QA kits only (see `identity::qa_place_second`; a release build never has it): `HEYLOOK_QA_PLACE=second` puts the first show on the second monitor (when no usable
//!   place is saved) and every show of the main window happens without activating it, so a tester's program keeps the foreground.
//! - Every failure is one line in startup.log (`[window ...]`), once per distinct text.
use crate::popout::{self, Mon, Rect, Saved};
use serde::{Deserialize, Serialize};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::Instant;
use tauri::{AppHandle, Manager};

/// The setting that holds [`MainSaved`].
pub const SETTING: &str = "window.main";
/// The smallest size, in logical pixels (tauri.conf.json `minWidth` / `minHeight`).
const MIN: (f64, f64) = (960.0, 560.0);
/// The size of a first start, in logical pixels (tauri.conf.json `width` / `height`; the second-monitor start of a QA kit uses it).
const DEFAULT: (f64, f64) = (1280.0, 800.0);
/// The share of a work area the default size may use.
const DEFAULT_SHARE: f64 = 0.9;

/// What is written to the setting: the place of a pop-out (`Saved`: position in physical pixels, OUTER size in logical pixels, maximized) and the monitor it was on.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct MainSaved {
    #[serde(flatten)]
    pub at: Saved,
    /// The scale of that monitor (for the log; the logical size already carries it).
    #[serde(default)]
    pub scale: f64,
    /// The work area of that monitor when it was saved: the same area now means the same monitor.
    #[serde(default)]
    pub mon: Option<Rect>,
}

/// Why a plan was made.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Why {
    Saved,
    SecondMonitor,
}

/// What to do to the window before its first show.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Plan {
    /// The OUTER rectangle in physical pixels.
    pub rect: Rect,
    pub maximized: bool,
    /// False when the system cannot place windows: only the size is set.
    pub position: bool,
    pub why: Why,
}

/// Can this system place a window? Wayland cannot (the compositor decides); everything else can.
pub fn can_position(os: &str, wayland: bool) -> bool {
    !(os == "linux" && wayland)
}

/// Is this session Wayland (GDK then talks Wayland unless `GDK_BACKEND` asks for x11)?
fn wayland_session() -> bool {
    if cfg!(not(target_os = "linux")) {
        return false;
    }
    let var = |k: &str| std::env::var(k).unwrap_or_default().to_lowercase();
    let backend = var("GDK_BACKEND");
    if backend.split(',').next() == Some("x11") {
        return false;
    }
    var("XDG_SESSION_TYPE") == "wayland" || !var("WAYLAND_DISPLAY").is_empty()
}

/// The monitor that holds the origin (0, 0) of the virtual desktop is the primary one (the system's own flag says the same; the geometry is the fallback).
fn is_primary(m: &Mon) -> bool {
    m.primary || (m.work.x <= 0 && m.work.y <= 0 && m.work.right() > 0 && m.work.bottom() > 0)
}

/// The first monitor that is not the primary one.
pub fn second_of(mons: &[Mon]) -> Option<&Mon> {
    mons.iter().find(|m| !is_primary(m))
}

/// Where the main window goes before its first show (pure). `None` = leave it where the system puts it (the primary monitor, as before).
/// 1. a saved place that is still on a connected monitor (see `popout::saved_rect`);
/// 2. QA only (`qa_second`): the default size, centred on the second monitor.
pub fn decide(saved: Option<&MainSaved>, mons: &[Mon], can_pos: bool, qa_second: bool) -> Option<Plan> {
    let fallback = popout::primary_of(mons)?;
    if let Some(s) = saved.filter(|s| s.at.w >= 1.0 && s.at.h >= 1.0) {
        let size_of = |m: &Mon| popout::size_on(m, (s.at.w, s.at.h), MIN, 1.0);
        if can_pos {
            let prefer = s.mon.and_then(|w| mons.iter().find(|m| m.work == w));
            if let Some(rect) = popout::saved_rect(&s.at, mons, fallback, prefer, size_of) {
                return Some(Plan { rect, maximized: s.at.maximized, position: true, why: Why::Saved });
            }
        } else {
            // no say over the place: the size (never larger than the primary monitor) and the maximized flag
            let (w, h) = size_of(fallback);
            return Some(Plan { rect: Rect { x: fallback.work.x, y: fallback.work.y, w, h }, maximized: s.at.maximized, position: false, why: Why::Saved });
        }
    }
    if qa_second && can_pos {
        let m = second_of(mons)?;
        let (w, h) = popout::size_on(m, DEFAULT, MIN, DEFAULT_SHARE);
        let rect = popout::clamp_into(Rect { x: m.work.center().0 - w / 2, y: m.work.center().1 - h / 2, w, h }, &m.work);
        return Some(Plan { rect, maximized: false, position: true, why: Why::SecondMonitor });
    }
    None
}

// ---------------------------------------------------------------- what the window is now

#[derive(Debug)]
struct Geo {
    rect: Option<Rect>,
    scale: f64,
    maximized: bool,
    mon: Option<Rect>,
    moves: u64,
    dirty: bool,
    /// The first show happened at this moment: the window system's own moves and resizes right after it are not the person's.
    shown_at: Option<Instant>,
}

static GEO: Mutex<Geo> = Mutex::new(Geo { rect: None, scale: 1.0, maximized: false, mon: None, moves: 0, dirty: false, shown_at: None });
/// The place was applied (once per run, at the first show).
static APPLIED: AtomicBool = AtomicBool::new(false);
/// A debounced write is waiting.
static SCHEDULED: AtomicBool = AtomicBool::new(false);
static FAILURES: Mutex<Vec<String>> = Mutex::new(Vec::new());

fn geo() -> std::sync::MutexGuard<'static, Geo> {
    GEO.lock().unwrap_or_else(|p| p.into_inner())
}

/// One line in startup.log for a failure, once per distinct text (a move event per pixel must not fill the log).
fn fail(what: &str) {
    let mut seen = FAILURES.lock().unwrap_or_else(|p| p.into_inner());
    if seen.iter().any(|s| s == what) {
        return;
    }
    seen.push(what.to_string());
    drop(seen);
    crate::startup::line("window", &format!("main window place: {what}"));
}

/// What a look at the window found (taken from a `Window` or a `WebviewWindow`).
struct Look {
    visible: bool,
    odd: bool,
    maximized: bool,
    rect: Option<Rect>,
    scale: f64,
    mon: Option<Rect>,
}

macro_rules! look_at {
    ($w:expr) => {{
        let w = $w;
        let rect = match (w.outer_position(), w.outer_size()) {
            (Ok(p), Ok(s)) => Some(Rect { x: p.x, y: p.y, w: s.width as i32, h: s.height as i32 }),
            // Wayland has no position to give: the size is still worth keeping
            (Err(_), Ok(s)) => Some(Rect { x: 0, y: 0, w: s.width as i32, h: s.height as i32 }),
            _ => None,
        };
        let mon = w.current_monitor().ok().flatten().map(|m| {
            let a = m.work_area();
            Rect { x: a.position.x, y: a.position.y, w: a.size.width as i32, h: a.size.height as i32 }
        });
        Look {
            visible: w.is_visible().unwrap_or(false),
            odd: w.is_minimized().unwrap_or(false) || w.is_fullscreen().unwrap_or(false),
            maximized: w.is_maximized().unwrap_or(false),
            rect,
            scale: w.scale_factor().unwrap_or(1.0),
            mon,
        }
    }};
}

/// Takes what a look found into `g` (pure apart from `g`). Returns true when something that is written down changed.
fn take(g: &mut Geo, l: &Look) -> bool {
    // a hidden window, a minimized or full-screen one and the parked one of a tray start (ghost.rs) say nothing about where the person put the window
    let parked = l.rect.is_some_and(|r| crate::ghost::is_parked_place(r.x));
    if !l.visible || parked {
        return false;
    }
    let settled = g.shown_at.is_some_and(|t| t.elapsed() >= popout::SETTLE);
    if !settled {
        return false;
    }
    let mut changed = popout::apply_geo(&mut g.rect, &mut g.scale, &mut g.maximized, l.rect, l.scale, l.maximized, l.odd);
    if !l.odd && l.maximized && g.rect.is_none() {
        // maximized from the start: the maximized rectangle is the best normal one there is
        g.rect = l.rect;
        g.scale = l.scale;
        changed = true;
    }
    if changed && !l.odd {
        if l.mon.is_some() {
            g.mon = l.mon;
        }
        g.moves += 1;
        g.dirty = true;
    }
    changed
}

/// The value to write down for what the window is (pure).
fn saved_of(g: &Geo) -> Option<MainSaved> {
    let r = g.rect?;
    if r.w <= 0 || r.h <= 0 {
        return None;
    }
    let s = if g.scale > 0.0 { g.scale } else { 1.0 };
    Some(MainSaved { at: Saved { x: r.x, y: r.y, w: (r.w as f64 / s).round(), h: (r.h as f64 / s).round(), maximized: g.maximized }, scale: s, mon: g.mon })
}

fn load_saved(app: &AppHandle) -> Option<MainSaved> {
    let db = app.state::<crate::AppState>().db.clone();
    let raw = crate::db::get_setting(&crate::lock(&db), SETTING)?;
    match serde_json::from_str(&raw) {
        Ok(s) => Some(s),
        Err(e) => {
            fail(&format!("the remembered place is unreadable ({e}): the default place is used"));
            None
        }
    }
}

fn store_saved(app: &AppHandle, s: &MainSaved) {
    let db = app.state::<crate::AppState>().db.clone();
    match serde_json::to_string(s) {
        Ok(raw) => {
            if let Err(e) = crate::db::set_setting(&crate::lock(&db), SETTING, &raw) {
                fail(&format!("the place could not be written down: {e}"));
            }
        }
        Err(e) => fail(&format!("the place could not be written down: {e}")),
    }
}

/// Writes down what the window is now, when it changed since the last write.
fn write_if_dirty(app: &AppHandle) {
    let saved = {
        let mut g = geo();
        if !g.dirty {
            return;
        }
        g.dirty = false;
        saved_of(&g)
    };
    if let Some(s) = saved {
        store_saved(app, &s);
    }
}

// ---------------------------------------------------------------- events

/// `Moved` / `Resized` of the main window: keep what it is and write it down a moment after the last change.
pub fn on_event(window: &tauri::Window, event: &tauri::WindowEvent) {
    if !matches!(event, tauri::WindowEvent::Moved(_) | tauri::WindowEvent::Resized(_)) {
        return;
    }
    let l = look_at!(window);
    let moves = {
        let mut g = geo();
        if !take(&mut g, &l) {
            return;
        }
        g.moves
    };
    schedule_write(window.app_handle(), moves);
}

/// One writer at a time: it waits [`popout::SAVE_DEBOUNCE`], and again while the window keeps changing.
fn schedule_write(app: &AppHandle, mut seen: u64) {
    if SCHEDULED.swap(true, Ordering::SeqCst) {
        return;
    }
    let app = app.clone();
    std::thread::spawn(move || loop {
        std::thread::sleep(popout::SAVE_DEBOUNCE);
        let now = geo().moves;
        if now == seen {
            write_if_dirty(&app);
            SCHEDULED.store(false, Ordering::SeqCst);
            // a change that came in between the check and the flag
            if geo().moves != now && !SCHEDULED.swap(true, Ordering::SeqCst) {
                seen = geo().moves;
                continue;
            }
            return;
        }
        seen = now;
    });
}

/// The window is about to be hidden to the tray, or the app quits: look at the window one last time and write down what is not written yet.
pub fn flush(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let l = look_at!(&w);
        take(&mut geo(), &l);
    }
    write_if_dirty(app);
}

// ---------------------------------------------------------------- the first show

/// Before the first show of the main window (called by `shell::show_main`, once per run): restores the remembered place, or, in a QA kit that asks for it, puts the
/// window on the second monitor. Then the window's own events are recorded.
pub fn before_show(app: &AppHandle, w: &tauri::WebviewWindow) {
    if APPLIED.swap(true, Ordering::SeqCst) {
        return;
    }
    let mons = popout::monitors(app);
    let saved = load_saved(app);
    let qa = crate::identity::qa_place_second();
    let can_pos = can_position(std::env::consts::OS, wayland_session());
    match decide(saved.as_ref(), &mons, can_pos, qa) {
        Some(plan) => {
            let ok = if plan.position {
                popout::set_outer_rect(w, &plan.rect)
            } else {
                // (no position on this system: the size only, the window stays where it is)
                let at = w.outer_position().map(|p| (p.x, p.y)).unwrap_or((plan.rect.x, plan.rect.y));
                popout::set_outer_rect(w, &Rect { x: at.0, y: at.1, ..plan.rect })
            };
            if plan.maximized {
                if let Err(e) = w.maximize() {
                    fail(&format!("maximize failed: {e}"));
                }
            }
            let scale = popout::fallback_scale(&mons, &plan.rect);
            {
                let mut g = geo();
                g.rect = Some(plan.rect);
                g.scale = scale;
                g.maximized = plan.maximized;
                g.mon = popout::monitor_of(&mons, &plan.rect).map(|m| m.work);
            }
            crate::startup::line(
                "window",
                &format!(
                    "main window place before the first show ({}): {},{} {}x{} px, scale {scale}, maximized {}{}{}",
                    if plan.why == Why::Saved { "remembered" } else { "QA: second monitor" },
                    plan.rect.x,
                    plan.rect.y,
                    plan.rect.w,
                    plan.rect.h,
                    plan.maximized,
                    if plan.position { "" } else { " (this system cannot place windows: size only)" },
                    if ok { "" } else { " (the window did not take the size)" },
                ),
            );
            if plan.why == Why::SecondMonitor {
                // written at once: a kit that is killed (not closed) must still reopen where it was
                let mut g = geo();
                g.dirty = true;
                g.moves += 1;
                let s = saved_of(&g);
                g.dirty = false;
                drop(g);
                if let Some(s) = s {
                    store_saved(app, &s);
                }
            }
        }
        None => {
            if saved.is_some() {
                crate::startup::line("window", "main window place: the remembered place is on no connected monitor (or too little of it is): the default place on the primary monitor");
            }
            if qa && !can_pos {
                crate::startup::line("window", "main window place: QA second monitor asked for, but this system cannot place windows: the default place");
            } else if qa && second_of(&mons).is_none() {
                crate::startup::line("window", "main window place: QA second monitor asked for, but only one monitor is connected: staying on the primary monitor (still shown without activation)");
            }
        }
    }
    geo().shown_at = Some(Instant::now());
}

/// A QA kit that asked for `HEYLOOK_QA_PLACE=second` never takes the foreground: the main window is shown without activating it. True when this did the show (the
/// caller then neither restores, shows nor focuses the window itself). Always false in any other build.
pub fn quiet_show(w: &tauri::WebviewWindow) -> bool {
    if !crate::identity::qa_place_second() {
        return false;
    }
    let on_screen = w.is_visible().unwrap_or(false) && !w.is_minimized().unwrap_or(false);
    if on_screen {
        return true; // nothing to show, and no focus either
    }
    #[cfg(windows)]
    {
        use windows::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, SetForegroundWindow};
        let before = unsafe { GetForegroundWindow() };
        let was_min = w.is_minimized().unwrap_or(false);
        // WS_EX_NOACTIVATE for the moment of the show: `show` then does not activate (the window is made without the focus, and tao drops that mark after the creation)
        let _ = w.set_focusable(false);
        if was_min {
            let _ = w.unminimize();
        }
        let _ = w.show();
        let _ = w.set_focusable(true);
        // belt and braces: if the show still took the foreground, give it back
        if let Ok(hwnd) = w.hwnd() {
            let now = unsafe { GetForegroundWindow() };
            if now == hwnd && !before.0.is_null() && before != hwnd {
                let back = unsafe { SetForegroundWindow(before).as_bool() };
                crate::startup::line("window", &format!("QA: the show took the foreground; handed it back ({})", if back { "done" } else { "refused" }));
            }
        }
    }
    #[cfg(not(windows))]
    {
        let _ = w.unminimize();
        let _ = w.show();
    }
    crate::startup::line("window", "QA: main window shown without activation");
    true
}

#[cfg(test)]
mod tests {
    use super::*;

    fn mon(x: i32, y: i32, w: i32, h: i32, scale: f64, primary: bool) -> Mon {
        Mon { work: Rect { x, y, w, h }, scale, primary }
    }

    fn saved(x: i32, y: i32, w: f64, h: f64, maximized: bool, mon: Option<Rect>) -> MainSaved {
        MainSaved { at: Saved { x, y, w, h, maximized }, scale: 1.0, mon }
    }

    /// The primary monitor and one on its right.
    fn two() -> Vec<Mon> {
        vec![mon(0, 0, 1920, 1040, 1.0, true), mon(1920, 0, 2560, 1400, 1.0, false)]
    }

    #[test]
    fn nothing_saved_keeps_the_default_place() {
        assert_eq!(decide(None, &two(), true, false), None);
        assert_eq!(decide(None, &[], true, false), None, "no monitor known: the system decides");
    }

    #[test]
    fn a_saved_place_on_a_connected_monitor_is_used_as_it_was() {
        let s = saved(2200, 100, 1280.0, 800.0, false, None);
        let p = decide(Some(&s), &two(), true, false).unwrap();
        assert_eq!(p.rect, Rect { x: 2200, y: 100, w: 1280, h: 800 });
        assert!(p.position && !p.maximized && p.why == Why::Saved);
    }

    #[test]
    fn a_saved_place_on_a_monitor_that_is_gone_falls_back_to_the_default_on_the_primary() {
        let s = saved(2200, 100, 1280.0, 800.0, false, Some(Rect { x: 1920, y: 0, w: 2560, h: 1400 }));
        let only_primary = vec![mon(0, 0, 1920, 1040, 1.0, true)];
        assert_eq!(decide(Some(&s), &only_primary, true, false), None);
        let far = saved(-30000, -30000, 1280.0, 800.0, false, None);
        assert_eq!(decide(Some(&far), &two(), true, false), None, "off every monitor");
    }

    #[test]
    fn a_window_that_is_partly_off_screen_is_pulled_back_in_and_one_that_is_mostly_off_screen_is_not_used() {
        // 300 px of 1280 hang over the right edge of the second monitor: used, shifted left
        let s = saved(4480 - 980, 100, 1280.0, 800.0, false, None);
        let p = decide(Some(&s), &two(), true, false).unwrap();
        assert_eq!(p.rect.x, 4480 - 1280);
        assert_eq!((p.rect.y, p.rect.w, p.rect.h), (100, 1280, 800));
        // only 200 px of 1280 are on a monitor: the title bar could not be grabbed reliably, the default place is used
        let off = saved(4480 - 200, 100, 1280.0, 800.0, false, None);
        assert_eq!(decide(Some(&off), &two(), true, false), None);
    }

    #[test]
    fn a_window_taller_than_the_screen_it_is_restored_to_is_shrunk_to_the_work_area() {
        let s = saved(0, 0, 1280.0, 1800.0, false, None);
        let p = decide(Some(&s), &two(), true, false).unwrap();
        assert!(p.rect.h <= 1040 && p.rect.bottom() <= 1040, "{p:?}");
    }

    #[test]
    fn maximized_is_restored_with_the_normal_rectangle_kept_for_un_maximizing() {
        let s = saved(100, 80, 1280.0, 800.0, true, None);
        let p = decide(Some(&s), &two(), true, false).unwrap();
        assert!(p.maximized);
        assert_eq!(p.rect, Rect { x: 100, y: 80, w: 1280, h: 800 });
    }

    #[test]
    fn the_size_follows_the_scale_of_the_monitor_it_is_restored_on() {
        // saved as 1280 x 800 logical on a monitor at 200 %: restored on the same monitor, 2560 x 1600 pixels
        let hi = vec![mon(0, 0, 3840, 2100, 2.0, true)];
        let s = saved(200, 100, 1280.0, 800.0, false, Some(hi[0].work));
        assert_eq!(decide(Some(&s), &hi, true, false).unwrap().rect, Rect { x: 200, y: 100, w: 2560, h: 1600 });
        // the monitor now runs at 125 %: the same logical size, 1600 x 1000 pixels (not the 2560 x 1600 of before)
        let lo = vec![mon(0, 0, 3840, 2100, 1.25, true)];
        assert_eq!(decide(Some(&s), &lo, true, false).unwrap().rect, Rect { x: 200, y: 100, w: 1600, h: 1000 });
    }

    #[test]
    fn the_monitor_it_was_saved_on_decides_the_scale_when_it_is_still_there() {
        // two monitors side by side, 100 % and 200 %; the window straddles their border but was saved on the 200 % one
        let mons = vec![mon(0, 0, 1920, 1040, 1.0, true), mon(1920, 0, 3840, 2100, 2.0, false)];
        let s = saved(1800, 100, 1000.0, 700.0, false, Some(mons[1].work));
        let p = decide(Some(&s), &mons, true, false).unwrap();
        assert_eq!((p.rect.w, p.rect.h), (2000, 1400));
    }

    #[test]
    fn a_size_below_the_minimum_is_raised_to_it() {
        let s = saved(100, 100, 300.0, 200.0, false, None);
        let p = decide(Some(&s), &two(), true, false).unwrap();
        assert_eq!((p.rect.w, p.rect.h), (960, 560));
    }

    #[test]
    fn a_system_that_cannot_place_windows_gets_the_size_and_the_flag_only() {
        assert!(can_position("windows", false) && can_position("macos", false) && can_position("linux", false));
        assert!(!can_position("linux", true));
        let s = saved(5000, 5000, 1280.0, 800.0, true, None);
        let p = decide(Some(&s), &two(), false, false).unwrap();
        assert!(!p.position && p.maximized);
        assert_eq!((p.rect.w, p.rect.h), (1280, 800));
        let big = saved(0, 0, 9000.0, 9000.0, false, None);
        let p = decide(Some(&big), &two(), false, false).unwrap();
        assert!(p.rect.w <= 1920 && p.rect.h <= 1040, "{p:?}");
    }

    #[test]
    fn the_second_monitor_is_the_one_that_is_not_the_primary_by_geometry() {
        let mons = two();
        assert_eq!(second_of(&mons).unwrap().work.x, 1920);
        // the second monitor on the LEFT of the primary has negative coordinates; the primary holds the origin even without the flag
        let left = vec![mon(-1920, 0, 1920, 1040, 1.0, false), mon(0, 0, 2560, 1400, 1.0, false)];
        assert_eq!(second_of(&left).unwrap().work.x, -1920);
        assert!(second_of(&[mon(0, 0, 1920, 1040, 1.0, true)]).is_none(), "one monitor: nothing to move to");
    }

    #[test]
    fn qa_second_puts_a_first_start_on_the_second_monitor_and_a_remembered_place_wins() {
        let p = decide(None, &two(), true, true).unwrap();
        assert_eq!(p.why, Why::SecondMonitor);
        let w = two()[1].work;
        assert!(w.contains(&p.rect), "{p:?} inside {w:?}");
        assert!(!p.maximized);
        // a remembered place is used (the later launches of the kit stay where the person put the window)
        let s = saved(100, 100, 1280.0, 800.0, false, None);
        assert_eq!(decide(Some(&s), &two(), true, true).unwrap().why, Why::Saved);
        // a remembered place on a monitor that is gone: the QA wish applies again
        let gone = saved(-30000, 0, 1280.0, 800.0, false, None);
        assert_eq!(decide(Some(&gone), &two(), true, true).unwrap().why, Why::SecondMonitor);
        // one monitor: stays on the primary
        assert_eq!(decide(None, &[mon(0, 0, 1920, 1040, 1.0, true)], true, true), None);
        // without the QA wish nothing moves
        assert_eq!(decide(None, &two(), true, false), None);
    }

    fn look(visible: bool, odd: bool, maximized: bool, rect: Rect) -> Look {
        Look { visible, odd, maximized, rect: Some(rect), scale: 1.0, mon: Some(Rect { x: 0, y: 0, w: 1920, h: 1040 }) }
    }

    fn geo_after_show() -> Geo {
        Geo { rect: Some(Rect { x: 100, y: 100, w: 1280, h: 800 }), scale: 1.0, maximized: false, mon: None, moves: 0, dirty: false, shown_at: Some(Instant::now() - popout::SETTLE * 2) }
    }

    #[test]
    fn a_move_is_recorded_and_the_monitor_with_it() {
        let mut g = geo_after_show();
        assert!(take(&mut g, &look(true, false, false, Rect { x: 300, y: 120, w: 1280, h: 800 })));
        assert_eq!(g.rect, Some(Rect { x: 300, y: 120, w: 1280, h: 800 }));
        assert!(g.dirty && g.moves == 1 && g.mon.is_some());
        assert!(!take(&mut g, &look(true, false, false, Rect { x: 301, y: 121, w: 1280, h: 800 })), "a pixel or two is the window system rounding");
    }

    #[test]
    fn minimized_fullscreen_hidden_parked_and_unsettled_windows_are_never_recorded() {
        let r = Rect { x: -32000, y: -32000, w: 160, h: 28 };
        let mut g = geo_after_show();
        assert!(!take(&mut g, &look(true, true, false, r)), "minimized");
        assert!(!take(&mut g, &look(false, false, false, Rect { x: 300, y: 300, w: 1280, h: 800 })), "hidden");
        assert!(!take(&mut g, &look(true, false, false, Rect { x: -12500, y: -12500, w: 1280, h: 800 })), "parked by a tray start");
        assert!(!g.dirty && g.rect == Some(Rect { x: 100, y: 100, w: 1280, h: 800 }));
        let mut fresh = Geo { shown_at: Some(Instant::now()), ..geo_after_show() };
        assert!(!take(&mut fresh, &look(true, false, false, Rect { x: 500, y: 500, w: 1280, h: 800 })), "right after the show");
        let mut never = Geo { shown_at: None, ..geo_after_show() };
        assert!(!take(&mut never, &look(true, false, false, Rect { x: 500, y: 500, w: 1280, h: 800 })), "before the first show");
    }

    #[test]
    fn maximizing_keeps_the_last_normal_rectangle_and_saves_the_flag() {
        let mut g = geo_after_show();
        assert!(take(&mut g, &look(true, false, true, Rect { x: 0, y: 0, w: 1920, h: 1040 })));
        let s = saved_of(&g).unwrap();
        assert!(s.at.maximized);
        assert_eq!((s.at.x, s.at.y, s.at.w, s.at.h), (100, 100, 1280.0, 800.0), "un-maximizing goes back to the normal rectangle");
        // restored again
        assert!(take(&mut g, &look(true, false, false, Rect { x: 100, y: 100, w: 1280, h: 800 })));
        assert!(!saved_of(&g).unwrap().at.maximized);
    }

    #[test]
    fn a_window_that_starts_maximized_with_no_normal_rectangle_saves_the_maximized_one() {
        let mut g = Geo { rect: None, ..geo_after_show() };
        assert!(take(&mut g, &look(true, false, true, Rect { x: 0, y: 0, w: 1920, h: 1040 })));
        let s = saved_of(&g).unwrap();
        assert!(s.at.maximized && s.at.w == 1920.0);
    }

    #[test]
    fn the_size_is_saved_in_logical_pixels_and_the_value_survives_the_setting() {
        let g = Geo { rect: Some(Rect { x: 50, y: 60, w: 2560, h: 1600 }), scale: 2.0, mon: Some(Rect { x: 0, y: 0, w: 3840, h: 2100 }), ..geo_after_show() };
        let s = saved_of(&g).unwrap();
        assert_eq!((s.at.w, s.at.h, s.scale), (1280.0, 800.0, 2.0));
        let back: MainSaved = serde_json::from_str(&serde_json::to_string(&s).unwrap()).unwrap();
        assert_eq!(back, s);
        // an old or hand-edited value without the monitor still reads
        let plain: MainSaved = serde_json::from_str(r#"{"x":10,"y":20,"w":1000,"h":700}"#).unwrap();
        assert!(!plain.at.maximized && plain.mon.is_none());
        assert!(saved_of(&Geo { rect: None, ..geo_after_show() }).is_none());
    }

    /// The source of a file without its test module (for the wiring tests).
    fn code(name: &str) -> String {
        let src = std::fs::read_to_string(format!("{}/src/{name}", env!("CARGO_MANIFEST_DIR"))).unwrap().replace("\r\n", "\n");
        src.split("\n#[cfg(test)]\nmod tests").next().unwrap().to_string()
    }

    #[test]
    fn the_show_restores_the_place_first_and_the_events_and_exits_write_it_down() {
        let shell = code("shell.rs");
        let show = &shell[shell.find("pub fn show_main").unwrap()..];
        let show = &show[..show.find("\n}\n").unwrap()];
        let (unpark, place, quiet, real) = (show.find("ghost::unpark(app)").unwrap(), show.find("mainplace::before_show(app, &w)").unwrap(), show.find("mainplace::quiet_show(&w)").unwrap(), show.find("w.show()").unwrap());
        assert!(unpark < place && place < quiet && quiet < real, "{show}");
        assert!(show.contains("if !quiet"), "{show}");
        let lib = code("lib.rs");
        let events = &lib[lib.find(".on_window_event(|window, event|").unwrap()..];
        let events = &events[..events.find(".invoke_handler").unwrap()];
        assert!(events.contains("mainplace::on_event(window, event)"), "{events}");
        let close = &events[events.find("tauri::WindowEvent::CloseRequested").unwrap()..];
        assert!(close.find("mainplace::flush").unwrap() < close.find("window.hide()").unwrap(), "written down before the window is hidden to the tray");
        let exit = &lib[lib.find("tauri::RunEvent::Exit =>").unwrap()..];
        assert!(exit.contains("mainplace::flush(app)"), "{exit}");
    }
}
