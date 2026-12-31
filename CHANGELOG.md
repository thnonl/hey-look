# Changelog

## 1.0.22 — 2026-12-31

### Added

- Select several messages in the list with the mouse: click the first one, then hold Shift and click the last one, and every message in between is selected too. Ctrl+click (Cmd+click on a Mac) adds or removes one message. Delete, move, mark or flag them all at once

### Changed

- In Drafts, Shift+click now selects drafts instead of opening one. To open a draft in its own window, double-click it

## 1.0.21 — 2026-12-03

### Added

- Attachments in a long conversation: each message with files now shows a paperclip with the number of files. Click it to open that message and go straight to its files. A button at the top of the conversation lists the messages that have files and takes you to each one
- The main window now opens where you left it: on the same screen, in the same place and at the same size, and maximized if it was

### Changed

- Security updates for some of the parts Hey Look! is built on

## 1.0.20 — 2026-11-19

### Fixed

- Pictures in a message: a newsletter with many pictures could flash once right after its pictures loaded, mostly when you opened it again and most clearly in dark mode. The message now stays still

## 1.0.19 — 2026-11-19

### Fixed

- Pictures in a message: some pictures in newsletters never appeared, even after Retry. They now appear like the other pictures

## 1.0.18 — 2026-11-13

### Fixed

- Pictures in a message: the pictures already showing no longer blink while the rest are still loading. Each picture fades in once, when it arrives, and then stays still

## 1.0.17 — 2026-11-12

### Changed

- Pictures in a message: while they load, each one shows as a plain grey box of the right size instead of a spinning circle, and a thin bar at the top of the message shows how much is left. Each picture fades in gently when it arrives

### Fixed

- The text under pictures no longer jumps down when the pictures arrive or when you choose to show hidden pictures

## 1.0.16 — 2026-11-12

### Fixed

- Message previews in the message list and in notifications: some support surveys and newsletters still showed bits of web page code instead of the message's words. Previews now show what the message says, including messages you already have

## 1.0.15 — 2026-11-10

### Fixed

- Message previews in the message list and in notifications: for some newsletters, the preview showed lines of code instead of the first words of the message, and some accented letters showed as codes. Previews now show the first words of the message with the right accents, including messages you already have

## 1.0.14 — 2026-11-05

### Changed

- Writing a message: the space where you type now takes most of the window, above your signature. A long signature is always shown in full, and a long message simply grows, so the whole message scrolls together with no gap before the signature
- After you sign in to Google or Microsoft in your browser (to add an account, sign in again or connect a calendar), Hey Look! comes back to the front by itself, even when it was minimized or in the tray

### Fixed

- Writing a message: clicking anywhere in the empty space where you type puts the cursor there, not in the signature

## 1.0.13 — 2026-11-03

### Fixed

- A conversation no longer shows every message twice when the mailbox keeps a message in two folders (for example Gmail: Inbox and All Mail); lists that span folders count each message once
- Gmail: a message moved back to the Inbox from All Mail is copied to the Inbox and stays in All Mail
- Adding a Google account asks for mail and calendar on one Google page, instead of opening a second window for the calendar
- Mail list: "Load older messages" is no longer shown when all mail is already loaded

## 1.0.12 — 2026-11-03

### Changed

- The font of the app is now Source Sans 3 (it was Inter), with a lighter bold. Text looks a little smaller at the same text size; Settings > Appearance > Text size makes it larger. Chinese and Japanese keep the system fonts
- Mail list: unread messages have a faint background in your accent colour
- Compact density: each message in the list takes two lines, and when you point at a message its buttons appear in place of the time
- macOS: after an update, Hey Look! asks for your Keychain password once instead of once for each saved password
- The reader window no longer has Next and Previous buttons or keys

### Added

- Windows and Linux: downloads for computers with an ARM processor (such as Windows laptops with a Snapdragon processor), marked ARM64 on the download page and on GitHub

### Fixed

- Pictures: when you show the pictures in a message, each one shows that it is loading, and a picture that cannot be loaded shows Retry straight away instead of a broken image
- Printing a message while pictures are loading or have failed prints plain boxes instead of the loading or error signs
- Linux: a reader window keeps its own message instead of following the one selected in the main window
- With several large mailboxes, the Inbox and its Other tab open much faster, and the window no longer freezes while the message list and the folder numbers load
- Mail list: read messages are no longer shown in bold
- When a message was sent to one of your addresses with a copy to another, Reply, Reply all and Forward now use the address it was sent to, also in the mailbox that got the copy
- Compose: the row of buttons no longer jumps while you type, and buttons that do not fit move to More actions
- A long menu that does not fit in the window can now be scrolled, so you can reach every item
- In menus, grey hint lines (such as "No templates yet") wrap onto a second line instead of being cut off
- Settings: a very long mailbox address ends in "…", and pointing at it shows the full address
- Calendar: long calendar names in the sidebar wrap onto up to three lines instead of being cut off, and pointing at a name shows it in full

## 1.0.11 — 2026-10-30

### Added

- Settings > Mailboxes > Reading & sync has a switch for the automatic picture rule: "Show pictures automatically for people I have written to and for well-known services". It is on by default (as in 1.0.10) and applies to all mailboxes. With it off, pictures show without a click only from the senders whose pictures you chose to always show. While "Always show pictures" is on, the switch cannot be changed, because pictures from every sender are shown anyway
- In the same place, "Senders whose pictures are not shown automatically" lists the senders you turned off with "Stop showing pictures from this sender", with the date each one was added, a Remove button and a search box once the list is long. Removing a sender lets the automatic rule show their pictures again
- "Show the list of well-known services" shows the built-in list of services whose mail can show pictures automatically, with the number of services. A service counts only when the sender check passes (DMARC or a DKIM signature from the same domain). The list cannot be edited
- Compose: after you press Send, the message stays on screen, locked, until it has gone, in the main window as well as in a window of its own. Undo, or a send that fails, unlocks the same message where it is. When the message has been sent, a check mark and "Message sent" show for about a second, then the compose closes
- macOS: when macOS puts Hey Look!'s notifications in Notification Center without showing a banner, Settings > Notifications says so and has an "Open System Settings" button, so that you can choose Banners or Alerts for Hey Look!

### Fixed

- Pictures that give both a single address and a list of sizes (`srcset`) no longer show as broken after Show pictures, Show all pictures, "Always show pictures from this sender" or the automatic rule. Hey Look! now loads only the single address and leaves out the list of sizes and the extra sources of a `<picture>`. A picture that gives only a list of sizes uses its first entry and stays hidden, like any other picture, until you allow it
- A message you move or delete now shows up, and is counted, in the folder it went to at once, not only after the Undo time and the next sync
- Calendar: a calendar named after the account's address (such as the main Google calendar) shows that address once instead of twice
- macOS: notifications now work (new mail and Send test). Hey Look! shows them through the macOS notification system (UserNotifications) and asks macOS for permission at the first Send test or the first new-mail alert. Before, it used a method that recent macOS versions ignore, so nothing was shown. Send test also shows while Hey Look! is in front. If macOS refuses, the message gives the macOS reason ("Notifications are not allowed for this application") and points to System Settings > Notifications. Clicking a notification brings Hey Look! forward and opens the conversation. New-mail alerts are still skipped while a Hey Look! window is in front. Windows and Linux are unchanged
- The preview text of a desktop notification and of the mail list no longer shows leftover markup such as `<!--[if !mso]><!` from some newsletters and Google account mails. This also applies to notifications for mail that was already stored
- The status line of an encrypted message in Compose reads more naturally, for example "Encrypted for you and 2 recipients. The subject is not encrypted." (English, German, Spanish, Japanese, Russian and Vietnamese)
- Spanish: the weekday letters above the small calendar are the Spanish ones, with X for Wednesday (before, the letters were lower case and Wednesday was "m")
- Russian: the name of a rule made for a sender no longer puts a case ending on the sender's name
- Vietnamese: Confidential mail is labelled "Bảo mật" instead of "Thư mật"
- Chinese: a space now separates Latin words (such as Hey Look!, Google or a domain) from the Chinese text around them
- Spanish: "Stop showing pictures from this sender" reads "Dejar de mostrar sus imágenes", and the hints of the rule values read "basta con que coincida una"

### Known limitations

- APT repository and Snap Store: not available in this release (download Hey Look! from GitHub or the website; it updates itself)
- Microsoft Store: Hey Look! is in the Store; the Store gets this release after Microsoft has approved it, so the Store version can be behind GitHub for a while
- Not tested by the project's QA with real accounts or real hardware; the owner checks these after the release and what he finds goes into the next version:
  - Google and Microsoft sign-in (mail and calendar) was tested with simulated sign-in servers, not with real Google or Microsoft accounts
  - Calendar: CalDAV sync was tested against simulated servers, not against real servers (iCloud, Fastmail, Baikal, Nextcloud, Radicale)
  - Confidential mail: hiding the window from screen capture (Windows Print Screen and Snipping Tool, macOS screenshots and screen recording) was not tested end to end with the real tools
  - The changes of 1.0.11 were tested on Windows 11 (on the computer itself, not in Windows Sandbox), on an Apple silicon Mac (Apple M1 Pro, macOS 27.0.1) and on an Ubuntu 24.04 ARM virtual machine (WebKitGTK 2.52.6), with debug builds of the 1.0.11 release candidate (on the Mac signed with a local test identity, not with the release signature) and with test mail servers instead of real mail accounts (on Linux GreenMail). On Windows and Linux every step was driven by test events through the test interface of the app (on Linux the pop-out compose send also through its own window), not by real mouse or keyboard input. On the Mac almost every step was driven the same way; real pointer input was used only to look at the Notifications page of System Settings (nothing was changed there) and to right-click a hidden picture (the menu opened and Show this picture loaded the picture; checked on an earlier build of the same release candidate). On Linux the checks covered pictures in all box sizes and 4 languages, a dark-source picture, the settings and DMARC fixtures, the compose lock, Undo, sent mark and its animation, an SMTP failure, the calendar label (event dialog, sidebar), move and delete with Undo and rollback, the rule dialog (English, Japanese) at 960x560, the Spanish notice and mini-calendar, and the bundled font; on the Mac the Japanese rule dialog at 960x560 was also checked. Moving a calendar event between calendars was tested on Windows only; the Linux and Mac test setups had no second writable calendar. On macOS the notification banner appeared on screen, also while Hey Look! was in the background; with the notification permission turned off, the note in Settings (checked in Spanish) showed its text and the Open System Settings button. The downloadable macOS app and the Linux packages (AppImage, .deb, .rpm) were not installed or tested. Windows 10, Intel Macs and macOS 11 and 12 are supported but were not tested on this release, and neither were real sign-in, audible sound, the system's own tooltips on Windows and touch input.
  - Rules were tested with simulated mail servers, not with real Gmail, Outlook or iCloud mailboxes (Gmail labels in particular)
- Windows 11 puts the icon of a new app in the hidden-icons flyout of the notification area; to see it in the bar, drag it out or turn it on in Windows Settings > Personalization > Taskbar
- macOS: each pop-out window you close keeps a small empty system window (about 0.2 MB) until Hey Look! quits
- macOS: the first time you print, macOS may ask whether Hey Look! may find devices on your local network; the system print window asks it, to find your printers, and Hey Look! uses the local network for nothing else
- Confidential mail: Linux has no screenshot blocking (the window is hidden from screen capture and recording on Windows and macOS only)
- Linux: notification buttons need a desktop whose notification service draws them, and the tray icon has no click action (use Open Hey Look! in its menu)
- Linux: the x86_64 release packages (AppImage, .deb, .rpm) were not installed or tested
- Calendar: some work or school organisations only let an administrator approve the Microsoft calendar permission
- Rules: there is no "Mailing list" condition yet; a rule for all mailboxes that moves mail in several mailboxes gives one "moved" notice with Undo per mailbox
- There is no plain-text-only mode when writing a message
- Folders can be created but not renamed or deleted in Hey Look!

## 1.0.10 — 2026-10-28

### Changed

- The text says "pictures" instead of "remote content" ("Show pictures", "Always show pictures from this sender", "Always show pictures" in Settings), in all eight languages
- Windows: starting Hey Look! with Windows now shows the window, like any other start. Before, it started hidden in the tray, and the hidden window could leave a white rectangle on the desktop. The window is made when the desktop is ready (taskbar, display and web view runtime), so it does not come up blank while Windows is still signing in
- Windows: the start-with-Windows entry of an existing install is rewritten at the first start of this version from `"<path>" --minimized` (or the older unquoted form) to `"<path>"`, so the update changes your next sign-in to a visible start. An entry of another program and one that you turned off in Task Manager are left alone
- The new-mail notification sound is quieter (9 dB lower, same sound)
- The text that Sign in with Google is open to a limited number of people is gone from the app and the website; when Google refuses a sign-in the app only says Google may have blocked it and offers a Gmail app password instead

### Added

- Pictures show without a click in messages from people you have written to (any of your mailboxes) and from a built-in list of well-known services (for example Google, Microsoft, Apple, Amazon, GitHub), but only when the message passes the sender check (the result your mail provider writes into the message), and never in Junk, in encrypted messages or after a failed check. An info button in the message header says why and offers "Stop showing pictures from this sender" (with Undo) for that exact address; Settings has no list of the senders turned off yet
- A hidden picture is now a visible box with a shield, "Picture hidden for privacy" and how to show it. Click it, press Enter, or right-click it (Shift+F10 with the keyboard) for "Show this picture", "Show all pictures in this message" and "Always show pictures from this sender"
- The app now ships its own font (Inter) so that text looks and wraps the same on Windows, macOS and Linux (Chinese and Japanese keep the system fonts; the font adds about 57 KB to the app)
- Senders whose pictures are always shown: a link in the notice above a message whose pictures are hidden, "Always show pictures from this sender", shows them at once and for every later message from that exact address (not in Junk, not for encrypted messages, not when the sender check failed, never for your own addresses). "Stop showing pictures from this sender" is in the same place, with Undo. The list is in Settings > Mailboxes > Reading & sync, with search, Remove and Remove all; Block sender takes the address off it
- Hey Look! is also available in the Microsoft Store (a link on the download page and in the README); the Store installs it and keeps it up to date
- Windows: Settings > Notifications has a new switch, "Start in the tray", under "Start Hey Look! when I sign in to Windows" (shown while that one is on; off by default; in all eight languages). Turning it on makes the entry `"<path>" --minimized` again: the app starts in the tray icon and the window stays hidden until you open it. Turning it off, or the start-with-Windows switch off, writes the entry at once
- Windows: a line under the switch "Start in the tray" says that with it on Hey Look! starts with its window closed and is opened from the tray icon
- `startup.log` has `[autostart]` lines that say which entry is registered and whether "Start in the tray" is on, and a `[gate]` line that says when a start is treated as a start at sign-in
- Account menu has "Account settings…"; One Inbox has a menu with "All accounts settings…"
- Mailboxes can be reordered by dragging the whole header row, the avatar in the narrow icon column or the Settings entry (touch: the grip only)
- Settings > Add account > iCloud, Yahoo, other: a Test connection button checks the incoming (IMAP) and outgoing (SMTP) server at the same time without saving anything, and says per server what is wrong and which field to fix (server name, port and security, certificate, password or app password), with one-click fixes for common mistakes (port and security, swapped hosts, trusting a certificate, an app password link, Google or Microsoft sign-in). A failed Add account shows the same lines (in all eight languages)

### Fixed

- The first message that arrives in a new account whose Inbox was empty now gives a notification (before, the first message was taken for part of the first sync and had none)
- The preview text of a message (in the list and in the notification) is plain words: the alt text of pictures ("[image: Google]", "[cid:...]"), link addresses and the words that pointed at an address ("at", "see", "visit") are left out; the message itself is not changed, and previews saved before are cleaned once
- With animations turned off in the system, the emoji picker's search box did not get the keyboard focus when it opened
- Windows: when Hey Look! cannot start because its data folder or the web view's folder cannot be used (a file where the folder should be, no permission to write), the message now names the folder and what Windows said, in your language, instead of blaming the Microsoft WebView2 Runtime, and it is shown before the web view makes its own English message; a missing runtime keeps its message
- Windows: a start in the tray no longer takes the keyboard focus for a moment while the hidden window is made, so what you are typing at sign-in is not interrupted
- Windows: turning on "Start Hey Look! when I sign in to Windows" is written to your own user's startup entry and read back. Before, a copy that ran as an administrator wrote the entry for all users, the switch showed "on" and your own entry was missing; now a failure turns the switch back off and shows the Windows error
- One Inbox always stays in Favorites (and is restored if it was removed); its star is gone
- Clicking the open message again no longer reloads it: the reading pane, loaded pictures and expanded messages stay
- The highlight of a found setting in Settings no longer covers the text of the setting
- macOS: Ctrl+click on a mailbox header no longer also collapses it, and a right-click on the left edge of an avatar in the icon column opens the account menu without opening the sidebar

### Known limitations

- APT repository and Snap Store: not available in this release (download Hey Look! from GitHub or the website; it updates itself)
- Microsoft Store: Hey Look! is in the Store; the Store gets this release after Microsoft has approved it, so the Store version can be behind GitHub for a while
- Not tested by the project's QA with real accounts or real hardware; the owner checks these after the release and what he finds goes into the next version:
  - Google and Microsoft sign-in (mail and calendar) was tested with simulated sign-in servers, not with real Google or Microsoft accounts
  - Calendar: CalDAV sync was tested against simulated servers, not against real servers (iCloud, Fastmail, Baikal, Nextcloud, Radicale)
  - Confidential mail: hiding the window from screen capture (Windows Print Screen and Snipping Tool, macOS screenshots and screen recording) was not tested end to end with the real tools
  - The changes of 1.0.10 were tested on Windows 11 (x64) in Windows Sandbox (debug builds, real mouse and keyboard input inside the sandbox), on an Apple silicon Mac (Apple M1 Pro, macOS 27.0.1; a release-profile build with debug assertions) and in an ARM virtual machine (UTM) on that Mac (Ubuntu 24.04.5, KDE Plasma 5.27 on X11, WebKitGTK 2.52; a debug build), all with copies of the app built from the source of this release. On the Mac and in the virtual machine most steps used real input (drags, right-click and Ctrl+click, clicks, typing in the Settings search, closing pop-out and compose windows); the autostart switch (checked in the launch agent or .desktop file on disk), opening a message and a few buttons were driven by test events. The downloadable macOS app and the Linux packages (AppImage, .deb, .rpm) were not installed or tested. Windows 10, Intel Macs and macOS 11 and 12 are supported but were not tested on this release, and neither were real sign-in, audible sound, the system's own tooltips on Windows and touch input.
  - The exact part of Windows (the compositor or the web view) that draws the white rectangle of a hidden window was not identified; the fix was found by experiment on one computer, and if a white rectangle still shows after a start with Windows, `startup.log` in the data folder of the app has `[ghost …]`, `[tray …]` and `[autostart …]` lines that tell what the app saw. A rectangle left by a copy that is already running goes away when that copy is opened from the tray once, or when 1.0.9 is installed
  - Rules were tested with simulated mail servers, not with real Gmail, Outlook or iCloud mailboxes (Gmail labels in particular)
- Windows 11 puts the icon of a new app in the hidden-icons flyout of the notification area; to see it in the bar, drag it out or turn it on in Windows Settings > Personalization > Taskbar
- macOS: each pop-out window you close keeps a small empty system window (about 0.2 MB) until Hey Look! quits
- macOS: the first time you print, macOS may ask whether Hey Look! may find devices on your local network; the system print window asks it, to find your printers, and Hey Look! uses the local network for nothing else
- Confidential mail: Linux has no screenshot blocking (the window is hidden from screen capture and recording on Windows and macOS only)
- Linux: notification buttons need a desktop whose notification service draws them, and the tray icon has no click action (use Open Hey Look! in its menu)
- Linux: the x86_64 release packages (AppImage, .deb, .rpm) were not installed or tested
- Calendar: some work or school organisations only let an administrator approve the Microsoft calendar permission
- Rules: there is no "Mailing list" condition yet; a rule for all mailboxes that moves mail in several mailboxes gives one "moved" notice with Undo per mailbox
- There is no plain-text-only mode when writing a message
- Folders can be created but not renamed or deleted in Hey Look!

## 1.0.9 — 2026-10-26

### Fixed

- Windows: a white rectangle stayed on the desktop after Hey Look! was started with Windows (or in the tray with `--minimized`) until you opened the app from the tray icon. The window of a tray start is made hidden and was never shown, and the Windows compositor still drew it. A tray start now parks that hidden window outside every screen and gives it back its place when it is shown (tray icon, Start menu, a second start, a notification); a look at the screen where the hidden window would be heals such a ghost if one appears, and writes `[ghost …]` lines in `startup.log`
- Windows: the entry "Start Hey Look! when I sign in to Windows" is kept in the form `"<path>" --minimized` (the path in quotes) and is written again at the start of the app when it differs; an entry of another program, or one that you turned off in Task Manager, is left alone
- A second start with `--minimized` (for example a second autostart) no longer brings the window up; a second start without it still shows the window
- After an update you asked for, or a restart you asked for, the window you were using comes back, also when the app had been started with Windows (it used to return to the tray)
- Windows: a start in the tray checks that the tray icon is really in the notification area, asks Windows to draw it again if it is not, and shows the window when the icon never appears (up to 15 seconds), so the app is never running unseen
- A test copy of the app has its own start-with-Windows entry; before, turning the switch on or off in a test copy changed the entry of the installed app
- A folder with dots in its name (for example `QA-1.0.8`) is shown in full in the list header, the rule list, the search rows and the command bar; before, only the part after the last dot ("8") showed
- Mail from another account of yours is answered to its sender: Reply, Reply all and Forward no longer send it back to your own address
- A rule that moves mail now makes sure the moved mail shows in its target folder: follow-up syncs run after 1.5, 4, 10, 25 and 60 seconds until it is there (on Gmail a rule-moved mail showed only at the next poll)
- A list that fits in the window no longer asks for older mail by itself, and a request for older mail ends after 90 seconds; the Unread and Flagged views no longer show "Loading…" for ever
- The recent searches panel no longer opens by itself when the window is restored or gets the focus again

### Known limitations

- APT repository, Microsoft Store and Snap Store: not available in this release (download Hey Look! from GitHub or the website; it updates itself)
- Not tested by the project's QA with real accounts or real hardware; the owner checks these after the release and what he finds goes into the next version:
  - Google and Microsoft sign-in (mail and calendar) was tested with simulated sign-in servers, not with real Google or Microsoft accounts
  - Calendar: CalDAV sync was tested against simulated servers, not against real servers (iCloud, Fastmail, Baikal, Nextcloud, Radicale)
  - Confidential mail: hiding the window from screen capture (Windows Print Screen and Snipping Tool, macOS screenshots and screen recording) was not tested end to end with the real tools
  - The changes of 1.0.9 were tested on Windows 11 (x64) on real hardware. They were not run on macOS or Linux: the start flag, the autostart plugin and the autostart entry of those systems are unchanged, and the shared changes (a second `--minimized` start, the window after a restart you asked for) were only built there by the release workflow. Windows 10, Intel Macs and macOS 11 and 12 are supported but were not tested
  - The exact part of Windows (the compositor or the web view) that draws the white rectangle of a hidden window was not identified; the fix was found by experiment on one computer, and if a white rectangle still shows after a start with Windows, `startup.log` in the data folder of the app has `[ghost …]`, `[tray …]` and `[autostart …]` lines that tell what the app saw. A rectangle left by a copy that is already running goes away when that copy is opened from the tray once, or when 1.0.9 is installed
  - Rules were tested with simulated mail servers, not with real Gmail, Outlook or iCloud mailboxes (Gmail labels in particular)
- Windows 11 puts the icon of a new app in the hidden-icons flyout of the notification area; to see it in the bar, drag it out or turn it on in Windows Settings > Personalization > Taskbar
- macOS: each pop-out window you close keeps a small empty system window (about 0.2 MB) until Hey Look! quits
- macOS: the first time you print, macOS may ask whether Hey Look! may find devices on your local network; the system print window asks it, to find your printers, and Hey Look! uses the local network for nothing else
- Confidential mail: Linux has no screenshot blocking (the window is hidden from screen capture and recording on Windows and macOS only)
- Linux: notification buttons need a desktop whose notification service draws them, and the tray icon has no click action (use Open Hey Look! in its menu)
- Linux: the x86_64 release packages (AppImage, .deb, .rpm) were not installed or tested
- Calendar: some work or school organisations only let an administrator approve the Microsoft calendar permission
- Rules: there is no "Mailing list" condition yet; a rule for all mailboxes that moves mail in several mailboxes gives one "moved" notice with Undo per mailbox
- There is no plain-text-only mode when writing a message
- Folders can be created but not renamed or deleted in Hey Look!

## 1.0.8 — 2026-10-25

### Added

- Rules (called Filters until now): right-click a message > "Create rule…" (also in the More menus of the reading pane and the message window, in the command bar and, for all rules, "Manage rules…" in the menu of a mailbox) opens a dialog with the sender, the subject and up to five suggested words from the message already filled in, in all eight languages. A rule can have several conditions (all must match; From, To, Subject, Body, or Subject or body; any of several words), can look in the body of a message (the first 20,000 characters; never for encrypted or Confidential mail), and can move the mail to a folder you pick or make there ("New folder…"), archive it, delete it, send it to Junk, mark it as read, flag it or pin it
- Rules run in the order of the list in Settings > Rules (Move up, Move down); the first rule that moves a message wins, and the rules that only mark it (read, flag, pin) still run. "Also move the messages already there" in the dialog, and "Run now" in Settings > Rules, apply a rule to the mail that is already in the folder (the newest 5,000 messages): the count is shown first, the move has the Undo time like any move, and "Undo" brings the mail back

### Changed

- "Filters" are called "Rules" in Settings (and in Settings search, where "filter" still finds them), the help text on the website and the README, in all eight languages. Rules you made before keep working

### Fixed

- Windows: after an in-app update the new window could stay white (no taskbar button) until you clicked the tray icon. The cause could not be reproduced, so the safety net was widened: every check of a new window now reads the screen for up to 30 seconds (it stopped after 3 seconds), a window that no check has found painted is checked again whenever it is shown (a click on the tray icon, a second start of the app, a notification) and asked once to redraw, and `startup.log` keeps the start of its run when it is cut at its size limit and its first line says how the process was started. If a white window comes back after an update, the first lines of `startup.log` in the data folder of the app tell how it started and what the checks saw
- Reply, Reply all and Forward show the pictures of the original message when Settings > Reading > Load remote content is on (a picture could not load there: empty boxes); when it is off they show the same boxes as the reading pane with a "Load content" button. Pictures from the web are still fetched by Hey Look! and never by the window, and the message you send is unchanged
- The name of the mailbox is on a line of its own above the Focused and Other tabs (it sat too close to the underline of the tabs); it has a tooltip with the full name and address
- "Loading…" no longer shows for ever under Filter: Flagged or Unread (and in the Unread view, or a Focused or Other tab with few messages) when the older mail that is read has nothing for the filter: the reading stops after a few requests and the end of the list has a "Load older messages" button; when a request fails the list says why, with a Retry button
- A list of "Saved info" from the browser (earlier searches) no longer opens over the search panel on Windows: the browser's autofill and password saving are off in every window of the app, and every text field says it wants no autocomplete. The entries the browser has already stored are not deleted, they are not offered
- A message you move (by hand, by drag or by a rule) shows in the folder it was moved to at once: Hey Look! reads that mailbox as soon as the move is done, instead of at the next sync, which could be two minutes later (in the meantime the message was in neither list)
- Rules and new-mail notifications work after the Inbox was emptied (Archive all, Run now): a sync of an Inbox with no mail on this computer was taken for the first sync and its mail was left alone; the highest message number the app has seen in each folder is remembered now
- Rules: "To is exactly" matches a message sent to several people when one of them is the address; a message you put back into the Inbox (Undo, Move to Inbox, drag) is not moved again by the rule that moved it out; a second move rule no longer marks the wrong folder as the one with new mail,; a second message of a conversation that was already moved is not moved again; mail from a blocked sender is not ruled

### Known limitations

- APT repository, Microsoft Store and Snap Store: not available in this release (download Hey Look! from GitHub or the website; it updates itself)
- Not tested by the project's QA with real accounts or real hardware; the owner checks these after the release and what he finds goes into the next version:
  - Google and Microsoft sign-in (mail and calendar) was tested with simulated sign-in servers, not with real Google or Microsoft accounts
  - Calendar: CalDAV sync was tested against simulated servers, not against real servers (iCloud, Fastmail, Baikal, Nextcloud, Radicale)
  - Confidential mail: hiding the window from screen capture (Windows Print Screen and Snipping Tool, macOS screenshots and screen recording) was not tested end to end with the real tools
  - The changes of 1.0.8 were tested on Windows 11 (x64) on real hardware, and their layout and behaviour in WebKit (the web engine of macOS and Linux) were checked on a MacBook Pro with Apple silicon (macOS 27) and in an ARM virtual machine (Ubuntu 24.04, KDE, WebKitGTK) on that Mac, with copies of the app built from the source of this release (the Linux copy was a debug build); the downloadable macOS app was only checked for its version and processor type. Windows 10, Intel Macs and macOS 11 and 12 are supported but were not tested
  - The white window after an in-app update (Windows) was not reproduced; whether the new checks cure it can only be seen in a real update, and the first lines of `startup.log` say what happened if it comes back
  - Rules were tested with simulated mail servers, not with real Gmail, Outlook or iCloud mailboxes (Gmail labels in particular)
- macOS: each pop-out window you close keeps a small empty system window (about 0.2 MB) until Hey Look! quits
- macOS: the first time you print, macOS may ask whether Hey Look! may find devices on your local network; the system print window asks it, to find your printers, and Hey Look! uses the local network for nothing else
- Confidential mail: Linux has no screenshot blocking (the window is hidden from screen capture and recording on Windows and macOS only)
- Linux: notification buttons need a desktop whose notification service draws them, and the tray icon has no click action (use Open Hey Look! in its menu)
- Linux: the x86_64 release packages (AppImage, .deb, .rpm) were not installed or tested; the tests ran on an ARM virtual machine
- Calendar: some work or school organisations only let an administrator approve the Microsoft calendar permission
- Rules: there is no "Mailing list" condition yet; a rule for all mailboxes that moves mail in several mailboxes gives one "moved" notice with Undo per mailbox
- There is no plain-text-only mode when writing a message
- Folders can be created but not renamed or deleted in Hey Look!

## 1.0.7 — 2026-10-25

### Added

- macOS: the menu bar has the standard items of a Mac mail app: Hey Look! > Settings… (Cmd+,), File > Print… (Cmd+P, on while the window with the focus shows a message you can print; off for Confidential mail, a message being written and Settings) and Help > Hey Look! Help (the help page in the language of the app). They follow the language of the app at once. The first time you print, macOS may ask about the local network (the print window looks for printers); the question now says why, in the 8 languages of the app.
- Linux: a new-mail notification has the buttons of the mailbox's Notifications > Buttons setting (Archive, Delete, Mark as read by default) when the desktop's notification service draws buttons, and a click on the notification opens the conversation; a button works also while the window is hidden. Settings says so when the desktop has no buttons.
- macOS: Print is in the More menu of a message (main window and message window) and Cmd+P prints in a message window; the system print sheet opens on that window with the message only, in the light colours, across as many pages as it needs.
- Linux: with the theme set to System the app follows the desktop's light or dark setting (read from the desktop portal, or from the GTK settings when there is no portal), also while it runs; the title bar, scroll bars and pop-up lists of the system follow too. Light and Dark chosen in Settings still win.
- A PDF attachment is drawn in the preview on macOS and Linux too (until now a card with Open and Save as): the pages with their text (select and copy, read by a screen reader), "Page 3 of 30" and zoom (Fit, 100 %, 150 %, 200 %) in the header, Esc and the arrows as for a picture. Links inside a PDF do nothing and nothing in a PDF runs; a PDF with a password says so, and one that cannot be drawn shows Open. The viewer is PDF.js (Apache-2.0, with its fonts, character maps and decoders; the licences are in the app's `pdfjs` folder) and loads when the first PDF is previewed. Windows is unchanged (the system's own viewer).
- A calendar event, Settings, the results of a search and the Scheduled list can each open in a window of their own (the "Open in new window" button; Shift+double-click an event), with the theme, the language and the keys of the other windows
- Reader windows have Previous and Next conversation buttons (and the keys k and j) that move through the list in the main window's order, the folder's list when the main window shows another, skipping drafts; the ends are greyed with a note
- A message being written in its own window can be moved back to the main window (the arrow button where "Pop out" is, or Ctrl+Shift+O, Cmd+Shift+O on a Mac): everything comes along, nothing is saved or asked unless the main window already holds a message with changes
- Drag a conversation from the list, or the subject of a reader window, onto a folder of the same mailbox in the side menu to move it (with Undo, like the Move to menu); drag an attachment from one message being written into another, in any window, to attach a copy
- New folder: right-click a mailbox in the side menu > "New folder…" makes a folder on the mail server (a label in Gmail), and right-click a folder you made > "New subfolder…" makes one subfolder under it (one level). The name is checked as you type (not empty, at most 100 characters, none of / * % " \\ or the server's separator, not INBOX, not one that is there), any language works, and the server's refusals are shown in the dialog. The new folder is in the side menu and in "Move to" at once; a folder with subfolders has a chevron to fold it (kept after a restart). The side menu now reads the folder tree from the server (a folder called "Release v1.0" is one folder, and `INBOX.Clients.Acme` on a server that uses dots is "Acme" under "Clients")
- Calendar: when you add a Google or Microsoft account, calendar sync can be turned on in the same step ("Also sync my calendar", ticked by default): right after the mail sign-in a second page asks for the calendar permission, and "Skip calendar" leaves it off. Mailboxes you added before get one small question in the Calendar sidebar, answered once ("Turn on…" or "Not now"). The permissions asked are the same as before
- APT repository and Microsoft Store: not available in this release. Hey Look! 1.0.7 is downloaded from GitHub or the website (Windows `.exe` or `.msi`, macOS `.dmg`, Linux AppImage, `.deb` or `.rpm`) and updates itself; the three entries below describe the packaging that is ready for a later release
- Linux: Hey Look! can be published to the Snap Store (`snap/snapcraft.yaml`, not uploaded in this release) and AppImageHub; the AppImage, `.deb` and `.rpm` carry AppStream metadata (`linux/io.github.thnonl.HeyLook.metainfo.xml`), so software centres show the name and description in the eight languages. A copy installed from the Snap Store is updated by the store: Settings > About says so and the app never asks GitHub for updates (see PACKAGING.md)
- Linux: the release workflow can build and sign an APT repository for the `.deb` (https://heylook.namthai.site/apt; Debian 12 or later, Ubuntu 22.04 or later, 64-bit). It is off in this release and the download page shows no APT commands. A copy that gets its updates from such a repository does not check GitHub: Settings > About says apt updates it and shows neither the "Check for updates" button nor the automatic-check switch (a `.deb` installed without the repository keeps the in-app updater). See PACKAGING.md
- Windows: the release workflow also builds an MSIX package for the Microsoft Store (not submitted to the Store in this release; the GitHub installers stay as they are). A copy installed from the Store keeps its mail, accounts and settings in the package's own folder (separate from a copy installed from GitHub: use one of them on a computer), keeps its passwords in Windows Credential Manager under its own name, shows its notifications under the package's name and never asks GitHub for updates: Settings > About says the Microsoft Store updates it and shows neither the "Check for updates" button nor the automatic-check switch. "Start Hey Look! when I sign in to Windows" uses the package's startup task: it can be turned off in Windows Settings > Apps > Startup or by an organisation, and then the switch is grey and says so
- Settings > About has a Privacy policy link, and Settings > AI Assistant has "Report a problem with AI content"; both open the website in the language of the app. The help page has a new section, "Content from the AI Assistant" (what the AI Assistant is and how to report harmful content), and its Updates answer explains the Store version
- The Windows installer is tidier: Add/Remove Programs shows the publisher (thnonl) and the details of `hey-look.exe` show the publisher and the copyright; a silent install (`/S`) no longer puts a shortcut on the desktop; an uninstall also removes the installer's registry key; and "Delete the application data" at uninstall also removes the saved passwords and tokens from Windows Credential Manager
- The Focused and Other tabs of the Inbox show how many unread conversations each holds (a number after the name, "99+" above 99; the same conversations that are in bold in the tab, without snoozed ones and blocked senders). When the list is narrow the Filter button shows only its icon (its tooltip and name stay "Filter"), and in the narrowest case in a long language it has a line of its own under the tabs
- The emoji picker has a search box (by name and keyword, in the app's language and in English: "heart", "tim", "coeur", "猫"), a "Recently used" tab with the last 16 emoji you inserted (kept after a restart, shared by messages, signatures and templates), and each emoji is announced by a screen reader with its name instead of the raw character. The names are Unicode CLDR annotations and load only when the picker opens
- Tables: Merge cells and Split cell (select cells by dragging across them or with Shift+Arrow from a cell's edge; the buttons are in the table tools bar and in the Table menu). A merged cell keeps the text of all its cells, the sent mail has colspan and rowspan, the Outside borders frame stays complete at merged cells, and the plain-text version writes a merged cell once with tabs for the columns it spans
- A picture in a signature or a template has the same toolbar as a picture in a message: sizes (Small 120, Medium 240, Large 360 px or Original), alignment, link, alt text and remove; the alt text is saved with the signature and sent with the mail
- Calendar: double-click an event to edit it (Ctrl+Enter, Cmd+Enter on a Mac, with the keyboard); an invitation, an event of a read-only calendar or an event only its organizer may change shows its details instead; a double-click on empty space still makes a new event
- Calendar: the extra dates of a series (RDATE lines of an invitation, an imported .ics file or a Google Calendar series) are shown next to the repeats, Save .ics keeps them, and a series with only extra dates reads "Custom"
- Calendar: a repeating event can be changed one occurrence at a time, from one occurrence on, or as a whole series, in My events, Google Calendar and Outlook: Edit, a double-click or Delete on an event of a series asks which part first (This occurrence, This and following, The whole series), the form says which part it changes, an occurrence changed on its own says so in its details, and a time or repeat-rule change asks before it resets occurrences changed one by one. Guests of an event you organize get one update per change (an occurrence carries its RECURRENCE-ID). Outlook repeat patterns the app does not map (for example the first Monday and Tuesday of a month) are kept as they are and cannot be changed there
- Calendar: repeating events can be created in Google Calendar and Outlook calendars (the Repeat choice was off for them); events of those calendars that repeat are no longer read-only
- Calendar: a mailbox that is not a Google or Outlook one (iCloud, Fastmail, Nextcloud, any other IMAP mailbox) can sync its calendar with a CalDAV server: Settings > the mailbox > Calendar > Set up…, then the server’s calendars appear next to the others, are kept up to date (only what changed is downloaded) and can be added to, changed and deleted from Hey Look!, including one occurrence, this and following, or the whole series of a repeating event. Hey Look! edits the server’s own copy of an event and leaves everything it does not manage (other properties, alarms, attachments) as it was; an event another program changed in between is not overwritten. A server that sends invitations itself (iCloud, Fastmail, Nextcloud) does, otherwise Hey Look! sends them from the mailbox. The password is the one of the server or an app password; it goes only to the server you entered.
- A mailbox or folder that got new mail since you last looked has a dot after its name and a bolder name in the side menu (the mailbox shows it when its Inbox has new mail; in the icon column the avatar gets a ring and a folder icon a small dot; the tooltip and screen readers say "New mail"). It goes when you open the folder, when the window comes forward with that folder in view, or when no unread mail is left in it. Your own sent mail and mail that only moved between folders do not count, and they no longer make a notification either. Nothing is kept after a restart
- "Opening message…" shows over the reading pane while a message is on its way to the screen (after 100 ms, so a quick open shows nothing, and for at least 300 ms once shown); the message window keeps it until the message is drawn instead of a blank body
- A big batch (20 conversations or more) archived, deleted, marked or flagged shows "Working on 30 conversations…" with a spinner until it is done; "Preparing to print…" shows while a long message is laid out for the print dialog; Save all attachments from the More menu shows "Loading…"; the list shows a small "Loading…" while a search, a tab or a filter reads, and the Check mail button is marked busy while it syncs
- Format painter in the formatting toolbar (Ctrl+Shift+D, Cmd+Shift+D on a Mac): click it to copy the formatting of the selection to the next text you select, double-click to keep it on, Esc stops it. In a narrow pane it is a row of the More menu
- AutoFormat as you type: typographic quotes of the app language, dashes, …, →, ←, ©, ®, ™; Ctrl+Z right after a change undoes it; on by default, Settings > Composing turns it off
- A mini toolbar (bold, italic, underline, font color, highlight, link) above text you select with the mouse; Alt+F10 reaches it from the keyboard; Settings > Composing turns it off
- Search on the server: below the results of a search, "Search on the server" also looks for mail that is not downloaded to this computer (the mailbox you search in, or every mailbox for "All mailboxes"; the folder, or every folder except Trash and Junk). It needs a word or more to search, shows up to 200 of the newest results marked "On the server" and says when more were found; a result opens like any message (the body is fetched on demand and the row stays out of the local list). Pinned and snoozed are known only on this computer, so the server search leaves them out and says so. Gmail searches use its own search words
- Link warning: besides a link whose text is another web address, Hey Look! now also asks before it opens a link whose text is an e-mail address but goes to another site, a link to an address that uses look-alike letters of another alphabet (Cyrillic or Greek letters in a Latin name, shown in its `xn--` form) and a link that hides its real address behind a user name (`https://bank.test@evil.test/`). Ordinary links, mailto: and tel: links, tracking redirects behind plain words and a sub-domain of the shown site (`bank.test` to `login.bank.test`) are not warned about
- Search in Settings: a box at the top of the Settings navigation (Ctrl+F, Cmd+F on a Mac, or / outside a field) finds a setting by the words you would use, in the language of the app, with or without accents ("chu ky" finds Chữ ký, "dark mode" finds Theme); Enter or a click shows its page, scrolls to it, lights it up and puts the cursor on it. The "Open settings" link of the remote-pictures banner lights its row the same way, also when animations are turned off
- Text menu in the reading areas: right-click selected text of a message (or press Shift+F10) to search your mail for it (the box shows the words, the list the results, the scope you chose stays), and right-click the subject to copy it, also in a message window
- An email link in a message opens a new message in Hey Look! with its address, Cc, Bcc, subject and text (instead of another mail program); Shift opens it in the other place, and a message window opens a compose window
- Settings > AI Assistant has an Advanced section (closed by default) with a "Model list URL": where Hey Look! asks for the list of models, for servers that do not list them at /models (for example /api/tags, /model/info, or an address with a query string). Empty keeps the automatic address. The key goes only to the server of the Base URL; for a list on another server a warning shows and a switch sends the key there, for that one server. Summarize, Translate and Write with AI never use this URL
- The model list is asked once when you stop typing (not on every key), once more only when the Base URL, the list URL or the key really changes, and a failed list says why instead of staying empty
- Summarize is greyed out, with the reason ("Confidential mail isn’t sent to the AI Assistant."), when every message of the conversation is Confidential, instead of offering "Set up AI"; in a conversation with some Confidential messages the others are summarized and the summary says that the Confidential ones were left out. Translate rows show their reason the same way
- Confidential mail: the labels of Microsoft Purview and the like are recognised in French, German, Spanish, Vietnamese, Russian, Japanese and Chinese too (for example "Confidentiel", "Streng vertraulich", "Altamente confidencial", "Tuyệt mật", "Конфиденциально", "社外秘", "机密"), not only in English; "Non confidentiel", "Nicht vertraulich", "Secrétariat" and the like stay normal mail. New mail only: mail already stored is not scanned again
- Confidential mail: a Sensitivity header or label inside an encrypted message protects the message as soon as you open it (banner, no copy, list shield, Save and Show original refuse), also after a restart
- The attachment preview steps through all the previewable attachments of a message (Previous / Next, the arrow keys, "2 of 3"); archives and other files that cannot be previewed are skipped, and a Confidential message has no PDF in it
- Calendar events made from Confidential mail are protected like the mail: no screen capture of the window while their details are open (Windows and macOS), the description cannot be copied, and Duplicate and Save .ics stay on screen, greyed, with the reason
- The Confidential banner names the AI Assistant, and on Linux it no longer claims that screen capture is turned off (Linux cannot block it); Print Screen shows no "turned off" message there

### Changed

- In the light theme mail is always shown on a light background; the dark message background is kept for the dark theme. The sun / moon button of a message in the light theme gives the dark background for this session only (it is not saved, and it goes when the theme changes or the app restarts); every switch of the theme, from Settings, the command bar or the system, puts the reading pane, the message windows and the "Preview as recipient" of a message being written back on the theme's own background within a second.
- The Windows installer (setup.exe) is shown in the language of Windows when that is one of the app's 8 languages (English otherwise), including the uninstaller and the "Delete the application data" question; some texts of the installer's own translations were corrected. The .msi stays in English.
- New mail has one Hey Look! sound (a soft pop) with an on / off switch in Settings > Notifications (per mailbox too) and a "Play sound" button, instead of the list of system sounds. It plays once for a batch of new mail, at most every 3 seconds, at your system volume, and not when the window is in front, notifications are paused or Windows says not to disturb you (a full-screen app, presentation mode, quiet time); mail you sent yourself or moved is not new mail. If you had chosen Silent, the switch is off after the update; any other choice turns it on. Calendar reminders keep the system sound and follow the switch. On a Mac the sound is the signal for new mail while the window is in the background
- The search panel opens simple: "Search in" (Current folder, All folders, All mailboxes; "All folders" is also the name when one mailbox is selected), your 5 most recent searches with a cross on each and "Clear all", and an "Advanced search" button that opens the filters, dates, fields and operators (it stays open until you restart the app). Keyboard: Down enters the panel, Left / Right change the scope, Up / Down move between recent searches, Delete removes one, Esc goes back to the box. Only 5 recent searches are kept (older ones are dropped)
- Linux .deb: the tray now uses the Ayatana indicator library (libayatana-appindicator3-1), which Debian 12 and Ubuntu install by default (the .deb used to ask for libappindicator3-1, which Debian 12 does not have)
- The app starts faster again: the message editor, Settings, the Calendar, the PGP dialogs and the windows of a message or a reply are loaded when you first need them (the editor is fetched in the background a moment after the app is up, so the first Reply or New mail opens as fast as before; a Reply still shows its window at once). The part of the program that runs at start is about 40 % smaller. If such a part cannot be loaded, the action is not done and a message says so; try again.
- The app starts faster and uses less memory: only the English texts are loaded at start; your language (and its date format) is loaded before the first window is drawn, and another language is loaded when you pick it in the language menu or in Settings (the window switches in one step, and stays as it was with an error message if the language could not be loaded). The first JavaScript the app has to read shrank by about 280 KB (compressed)
- Calendar: a mailbox with calendar sync shows the invitations it received in its main calendar (same colour, same checkbox) instead of a separate "Invitations" entry in the list; the entry comes back with everything in it when you turn sync off. An invitation that the service did not add to your calendar says so in its preview. Outlook meetings that come from another service (Google, iCloud) are no longer shown twice: Hey Look! now reads the original meeting ID out of Outlook's, and matches a single meeting by its title and time when the ID is different
- Calendar: when the calendar permission is refused, times out or is only partly allowed, the message now says you can try again when you are ready (it used to say "Turn the switch on"), and the page in the browser offers to try again or to continue without calendar sync
- Count Other (bulk) mail is now on by default, also after updating: the tray, taskbar and Dock badges and the Inbox count include newsletters. Turn it off in Settings > Notifications & tray (it stays off after that). The side-menu Inbox number now leaves out snoozed conversations and mail from blocked senders, like the tray and the tabs, and the switch changes the numbers at once instead of at the next refresh
- The question for a big picture (Settings > Composing, "Resize large pictures automatically" off) offers only what the button does: "Resize" for a picture wider than 1600 px, "Compress" for a JPEG or WebP that is not wider, "Convert to PNG" for such a GIF, and nothing for such a PNG; a re-encoded picture that would not be smaller is kept as it is (with a notice when you pressed the button)
- The action row of a message you write is always one row, in every language: what does not fit (Write with AI, Templates, Save draft, Importance, Confidential, Sign, Encrypt, Meeting, Picture, in that order) moves into "More actions", and comes back when the window grows; Send, Discard and Attach never move
- A blocked remote picture in a message you read is drawn as a box of the size the message gave it (48 x 48 when it gave none) with an icon and the picture's description; tracking pixels are not drawn at all. "Load content" loads the real pictures
- The Week view of the calendar fits 08:00 to 20:00 on the screen when the window is tall enough (the hours are between 32 and 48 px high), so an evening event is no longer hidden below the fold
- A failed email link (no mail program on the computer) says "default mail app" and copies only the address; on a Mac the quit question and the Send later popover say "menu bar" instead of "tray"
- The website moved to https://heylook.namthai.site/ (the old thnonl.github.io/hey-look/ addresses are redirected there)
- The website's Support page is simpler, in all 8 languages: one Ko-fi button ("Buy me a coffee") and other ways to help (a star on GitHub, a bug report, a better translation, telling a friend); the bank transfer QR code and its images were removed from the website, and the privacy policy no longer mentions the QR image
- The README is short and points to the website for features, help and policies
- Settings > About > Buy me a coffee and the occasional support reminder open the Support page of the website in the app's language (English when the website has no page in that language)
- Calendar: the event preview shows Edit, Duplicate, Save .ics and Delete as buttons (icon and label, red Delete last) instead of a More menu; under 300 px wide only the icons stay. The preview never reaches past the window: its details scroll and the buttons stay visible, and Esc while a question is open on it answers the question only
- Calendar: a confirmation ("Allow calendar access in your browser?") comes before the browser opens when you turn calendar sync on in Settings or press Allow access again
- Calendar: an update, a cancellation or an answer by mail that fails the sender check of your mail server (DKIM, SPF or DMARC) is not applied by itself: the invitation card says so and offers Apply anyway; a new invitation that fails it is not added automatically (Add to calendar and the answer buttons still add it). Mail without a result from the server behaves as before
- Google Calendar sync downloads only what changed in the list of calendars, and a calendar with more than 25,000 events is downloaded in full once a day instead of every 5 minutes
- The window shows the app's own colours and a small logo while it starts, instead of a white window: the window takes the colour of your theme (Light, Dark, or the system's) from the first frame, also in a message window, and a start screen with the logo and a thin spinner (a still logo when the system asks for reduced motion) stays until the app is up
- Send shows a ring on its button from the press until the Undo toast (or the lock of the message window) is there, and ignores a second press; in the main window a "Sending…" toast with a ring covers a big message while it goes to the outbox and to the server
- Text on the screen can no longer be selected by accident (a double-click on a message row, a folder, a label or a button used to highlight a word): you can select and copy in text fields, the subject, sender, recipients, date and body of a message, a summary or translation, Show original, key fingerprints, the version in Settings > About and the text of an error message. Dragging over the sender no longer folds the message
- Pop-out windows open larger: message 960 x 780 (was 760 x 680), reader 1040 x 820, event 760 x 780, settings 1040 x 760, search 960 x 780, scheduled list 860 x 700; on a small screen a window is still cut to 90 % of the work area, the smallest sizes are unchanged, and a window you resized keeps its size
- The message window and the reader window open taller: 960 x 920 and 1040 x 960 (were 960 x 780 and 1040 x 820), so more of the message shows; widths are unchanged, on a small screen a window is still cut to 90 % of the work area (a 1080p screen shows the message window whole and the reader window at 936 px), and a size you resized to is kept
- Push (IMAP IDLE) now keeps a connection open to the Inbox and to up to 3 more folders from Favorites (not Drafts, Deleted Items or Junk Email), so new mail in a followed folder arrives at once; the other folders are still checked every 10 minutes. Settings > Reading > Get new mail instantly says so
- Quit while a message waits out the Undo time sends it at once; a message is never sent twice after a crash or a restart (it is marked as accepted by the mail server before anything else is done, and the "Sent" copy is stored once). The log and the question say the same
- Lowering the limit of downloaded mail (Settings > Reading) removes the extra local mail at once, oldest first, keeping flagged, pinned and snoozed mail and drafts (it stays on the server); the notice at the end of the list follows every removal
- Secret keys of OpenPGP are locked with the strongest iterated S2K (SHA-256, 65,011,712 bytes per try, as GnuPG does) when you generate a key, import one that has no passphrase or change a passphrase; keys stored earlier keep the S2K they have until their passphrase is changed. The keys stay in the app's database, each locked by its own passphrase (a test pins it)
- Opening a file of a type that can run code asks first on macOS and Linux too: `.webloc`, `.inetloc`, `.fileloc`, `.kext`, `.prefpane`, `.dylib`, `.plugin`, `.osax`, `.bash`, `.zsh`, `.csh`, `.ksh`, `.fish`, `.flatpakref`, `.flatpak`, `.snap`, `.apk` and `.xpi`
- The Website link of Settings > About and the help link of a Google sign-in that ended open the website in the language of the app
- Search in Gmail from the Archive folder (or from all mailboxes) searches Gmail's All Mail, like the app's own Archive search: it no longer reaches Spam and Trash
- In Settings > AI Assistant the Advanced section (Model list URL) sits above the Save button, so that everything Save stores is above it; opening Advanced moves Save down. The Settings search box shows its placeholder at 12 px so that the longest one (German) fits in fonts with wide letters

### Fixed
- Unsubscribe from a newsletter without a List-Unsubscribe header (the link in the message body): the words are checked for all eight languages. Added the common ones that were missing (Vietnamese "hủy nhận tin", "bỏ đăng kí"; Chinese "不再接收", "停止接收"; Japanese "購読解除", "配信を停止", "メルマガ解除"; French "Désabonnez-vous", "ne plus recevoir"; Spanish "darte de baja", "cancela tu suscripción"; German "Abo kündigen", "keine weiteren E-Mails"; Russian "отпишитесь", "отменить подписку"), spelling without accents or with decomposed accents now matches too, and wordings of orders and accounts no longer offer Unsubscribe ("hủy nhận hàng", "ngừng nhận đơn", "Von allen Geräten abmelden"); the German "abmelden" counts only next to a newsletter, subscription or e-mail word. The same words clean the preview text of the message list and the notifications.
- Confidential mail: a label name that the sender's server writes as an RFC 2047 encoded word (Exchange and Purview do this for "Bảo mật", "Конфиденциально", "機密", "机密" and every other non-ASCII name; also folded, in several words or in a non-UTF-8 charset such as Shift_JIS, GBK or Windows-1251) is now recognised, so the message gets the shield, the banner and the Print, copy and forward limits; a label that says the opposite ("Never confidential", "Not confidential", "Non confidentiel", "Nicht vertraulich", "Nunca confidencial", "Không bí mật", "Никогда не секретно", "非机密") is no longer taken for Confidential in any of the eight languages.

- Security: the TLS libraries (rustls 0.23.46, rustls-webpki 0.103.16, webpki-root-certs 1.0.11) are updated to the versions that fix the advisories of October 2026 (secrets in debug output, a certificate check that accepted distrusted intermediates, distrusted emSign roots). The Windows build no longer contains the zip library at all (no update package of ours is a zip file), which removes the exposure to the zip unpacking advisories; the few advisories that have no fix yet (OpenPGP key crypto: rsa and crypto-bigint timing, which needs timing measurements on your own computer) are listed with their reasons in `src-tauri/.cargo/audit.toml`
- A big mail in the dark message background no longer makes the app use more and more memory on a Mac: the colours of a mail are worked out once and kept, and the work is done in one hidden frame instead of in the frame that shows the message (the same mail opens again without the work; the look is the same)
- macOS 11 and 12 with an older Safari engine (before 16.2): the accent colour and the tints of the buttons, links and focus ring are worked out by the app when the engine has no color-mix(), instead of being lost in the dark theme
- "Opening message…" while a mail loads now covers the whole message area as one surface in the colour the mail will have there (white, or the dark background), with readable text; before, a small box of the app colour sat in the middle of the area with the mail or the pane showing on both sides.
- macOS: opening many large mails no longer makes the app use more and more memory: a conversation now reaches the window as raw bytes instead of one big text that the web view kept after it was shown (the mail looks and behaves the same).
- macOS and Linux: a window logged an "is_permission_granted not allowed" error on every start because the notification permission check the system adds to every window was not allowed (no effect on notifications).
- Linux without a tray (for example KDE with the System Tray widget removed): Welcome, the quit question, the Send later picker, Settings > Filters and the Settings tab no longer talk about the tray; "Send test" says at once when no notification service is running. The macOS Welcome screen says "menu bar".
- Linux: a log out, a shut down or a `kill` (SIGTERM, SIGHUP, SIGINT) closes the push connections and saves the queued actions before Hey Look! ends, like a macOS log out.
- A newsletter that has a dark design (`prefers-color-scheme: dark`) now follows the message background (Original = its light design, Dark = its dark design, as the button in the reading pane says), not the colour setting of the system or of the app; switching the background changes it at once without reloading the message, and printing is always light.
- macOS: the app now asks macOS for permission to show notifications (banners, sound and the Dock badge), once, when you have an account and notifications or the Dock badge are on, when you press Send test, or when you turn them on in Settings. Without that permission macOS never registered Hey Look! in System Settings > Notifications and the Dock showed no unread number. If notifications are turned off for the app, Settings > Notifications & tray says so and has an "Open System Settings" button; Send test works in every state (the old "not available on macOS" message is gone).
- macOS: a window that is closed no longer leaves about 1.4 MB behind (the window toolkit's release fix is built in; only a small empty system window of about 0.2 MB stays until Hey Look! quits, see Known limitations), and the title bar of every window is the colour of the app in the dark theme instead of a lighter grey strip
- macOS: when a pop-out window is closed, its web content and views are taken apart after the window has ended (observers, drag targets, delegate, first responder, web view, content view), so a closed window keeps no page in memory; nothing is released by hand any more.
- Windows 11: the title bar of the message, reader and other windows has the colour of the main window's top bar in Light and in Dark, and its text stays readable on any top bar colour
- A window whose page stops working is reloaded once with what it showed (a message as of its last automatic copy); if it stops again it is closed with a message and what you wrote is saved to Drafts
- Reply, Reply all and Forward of a long message open at once: the new message appears in the same moment with the subject and "Preparing reply…" (or "Preparing forward…" / "Getting the attachments…"), the recipients, the pictures and the quote are filled in together when they are ready, and Discard or Esc while it prepares leaves nothing behind (no draft). Before, a long mail showed nothing for several seconds because the whole message was downloaded from the server just to read its Reply-To and References, one step after the other. Those headers are now saved with each message when it is synced, a message from before this version reads only its header block from the server once, and the pictures of the quote and the attachments of a forward are fetched four at a time
- Reply, Reply all and Forward fill the message that opened at once instead of building a second one: the same message pane (or window) and the same editor take the recipients, the quote, the signature and the attachments in one step, so a reply to a short mail is complete about 150 ms sooner and "Preparing reply…" does not flash for it, the Cc and Bcc rows of a Reply all with Cc recipients are there from the first moment (nothing is added at the fill), Ctrl+Z (Cmd+Z) right after it opens does not take the message away, and a reply or forward you have not touched is still closed without a question and never saved as a draft or a recovery copy
- Unsubscribe works for newsletters that write the `List-Unsubscribe` header in encoded pieces (SendGrid and similar): the button no longer says that the message has no unsubscribe link, also for messages that were saved before
- A message without a `List-Unsubscribe` header can still be unsubscribed from when it shows an unsubscribe link in its text: the notice offers Unsubscribe and the link opens in the browser (nothing is posted for you)
- Unsubscribing by e-mail uses the address, the subject and the text of the unsubscribe link (the subject often holds the sender's code for you; before it was always "unsubscribe"); a web link is tried before an e-mail one
- Windows: a window opened from the tray, by a second start or from a notification after the app had started hidden at login could be completely white (no interface) although the app and its web view reported everything fine. After every show from the tray (or from the taskbar when it was minimized) the app now reads the pixels of the window from the screen (not by asking the web view, which crashed it on PCs with an overlay hook), 0.3 s, 1 s and 3 s later; a window of one colour is cured step by step (the web view takes up its visibility again, its size is nudged by 1 px, hide + show, reload, restart: each at most once per blank window, the restart at most three times in ten minutes) and `startup.log` says which step cured it
- Windows: when Hey Look! starts with Windows (Open at login) it waits for the desktop before it creates its window (the taskbar, desktop composition, a display, an active session, which an unconnected remote desktop session is not, and the WebView2 runtime; at most 60 seconds, then it goes on anyway), so a start before the session was ready, for example over a remote desktop, is no longer left with a white window. The tray icon, the mail checks and sending do not wait, and opening the window from the tray or by a second start during that time makes it at once. A start you make yourself is not delayed
- macOS: the unread number on the Dock icon is set on the main thread, as soon as the window is up and again when you change the badge settings (Settings > Notifications & tray), and every attempt is written to the log (`startup.log`, lines `[badge ...]`) with the result, so a Dock icon that still shows no number can be explained instead of guessed at
- The website's Support page: the two buttons of the coffee card ("Buy me a coffee" and the widget button) stay on one line when they fit within 8 px of the card's width, instead of wrapping on a 1 px difference (seen in Japanese at 700 px)
- The Focused and Other tabs and their numbers stay inside the message list whatever the font is (Russian and German on a Mac or Linux are wider than on Windows): when the two tabs alone are wider than the list, their text gets a little smaller until they fit, the header never scrolls sideways, and the Filter button keeps its icon (on a line of its own when even that does not fit beside the tabs).
- Calendar sync of a Gmail mailbox added with an app password: a build without a Google sign-in client shows the switch off with "This build of Hey Look! can’t sync calendars with Google." instead of an error after the click, and an address written as j.doe@googlemail.com is accepted when Google answers jdoe@gmail.com
- When you delete, archive or move a conversation, the unread numbers of the side menu and of the Focused / Other tabs drop at once, together with the row, and not only after the Undo time; Undo puts the numbers back.
- Saving a draft of a message with big pictures no longer stops the whole app. An encrypted draft (the default when Encrypt is on) with 20 MB of pictures took half an hour to build on a Mac with the window not answering; it is now built in about a second (the time grew with the square of the size), the database is no longer locked while a message is encrypted, signed, decrypted or put together for the outbox, and a draft over 100 MB gets a clear message instead of a try (the limit for sending stays 25 MB)
- A link inside a sentence of a notice ("This looks like a newsletter. Unsubscribe", the blocked pictures banner, the signature and invitation notices, the update notices) sits on the same line as the words in front of it instead of a little lower, also when the link wraps to a second line in a narrow window or a long language; its click box stays 24 px high
- On a Mac, Cmd+Option+Shift+V ("Paste and Match Style") pastes text only in the message body, like Cmd+Shift+V (the other Cmd+Option keys stay off in the editor); Settings > Keyboard shortcuts lists both keys
- On Linux, Ctrl+Shift+V pastes the text of a clipboard that holds HTML only (a copy from some programs) instead of pasting nothing: the HTML is turned into text the way "Keep text only" does (list numbers, table rows), without formatting; an empty clipboard still does nothing
- The link dialog follows Outlook's Insert Hyperlink: "Text to display" above "Address" (the focus is in Address), "Cancel" and "Insert" for a new link, "Remove link", "Open link", "Cancel" and "Save" for an existing one, Enter is the main button and Esc cancels with the selection as it was
- A screen reader announces the formatting toggles as pressed or not pressed, the on/off rows of the More menus (Subscript, Meeting, Encrypt, Sign, Confidential, Write with AI) as check boxes with their state, and the To, Cc and Bcc fields as a list box with the highlighted suggestion
- The picture toolbar can be reached with the keyboard: with a picture selected, Alt+F10 moves the focus to it, Left, Right, Home and End move between its controls, Enter presses, Esc goes back to the text with the picture still selected (a screen reader reads it as a toolbar with named groups)
- The right-click menu is the app's own on every text that is not a field: the message you read (in the reading pane and in the window of its own), the mailbox names, the ribbon, the headers and the settings text no longer show the browser's own menu (Look Up, Reload, Inspect Element ...); the reader and the compose window showed the app's menu twice. Fields you write in keep the system's menu, and a PDF keeps the PDF viewer's menu
- A press elsewhere closes an open menu, calendar popup or colour palette inside a dialog (Settings, New event, the key dialogs), on the top bar of Windows (the logo, the title, an empty part of the bar) and inside the text of a message you read
- New mail opened in the first moments after the start is no longer lost: a request that comes while the mailboxes are still being read (the button, the key C, the command bar, the tray or menu bar icon menu) is kept and opens when they are ready, with a message and a spinner while it waits, and "Couldn't open a new message" with Retry after 30 seconds (if the mailboxes are ready after that, the message goes and the new message opens by itself)
- Ctrl+B (Cmd+B) and the side menu button follow what is on screen in a narrow window: the full menu opens over the list with the keyboard focus on the selected folder, the button reads "Collapse side menu", and the next press closes it; your saved choice is not changed
- The accessible name of the message body, the signature editor and the template editor follows a language switch while they are open
- A hidden file picker no longer takes a Tab stop in the message header; the preview in Settings > Appearance is a picture only (nothing in it takes the focus or reacts to a click)
- "Show in folder" says when it could not show the file (for example after the file was moved or deleted) instead of doing nothing, and on Linux it opens the folder when the file manager cannot select the file
- Every Copy button (View original, encryption keys, Copy sender email, the webmail search) works on Linux and on a Mac and says "Couldn't copy to the clipboard" when it could not copy
- A new Summarize, Translate or Write with AI removes the message about the earlier AI problem at once
- Starting a sixth translation, or deleting mail while translations run, no longer removes the message of a running translation; only the short-lived messages are limited to five
- Discard on a draft you opened from Drafts and changed asks "Discard your changes?" and puts the draft back the way it was when you opened it (the edits an autosave saved no longer stay in Drafts); a new message keeps the old question
- A new message that was autosaved and then emptied (all text, recipients and files removed) leaves no draft behind when you close it, move to another mail or close its window
- A message with nothing in it is never saved as a draft: a new message with only recipients (or a reply or forward you did not change, or only Importance, Encrypt, Sign, the signature or the Meeting strip without a place) is no longer autosaved to Drafts, and closing it, leaving it, Discard, quitting or an update restart ask nothing and write nothing; text, a subject, a picture or a file you added, or a meeting place still make a draft. "Save draft" with nothing in the message says "Nothing to save yet" and keeps it open. After a crash, a message that only has recipients is kept on this computer ("Continue writing" opens it) and is not written to Drafts
- "Move to Drafts" of an encrypted scheduled message stores the draft for your own key only, like every other draft (it was also encrypted for the recipients); a locked key asks for its passphrase first
- Delete, Archive and Move act on the messages they were pressed on: a message that arrives in the conversation during the Undo time stays in the Inbox; each queued move, Undo and finished move is written to the log (no subjects or addresses)
- Undo of a send, a failed send, a message moved into a window and a restored message keep the signature choice (Automatic, a named signature or No signature) instead of turning Automatic into No signature
- A signed or encrypted message that was scheduled goes out with the date of the send, not the day it was scheduled; a Reply sets Answered and a Forward sets Forwarded on the original on the mail server once the message is sent (other mail programs show these)
- A draft from before 1.0.6 that forwards a message with a signature keeps your own signature in the signature box
- A recipient whose key can only sign now reads "their key can only sign, not encrypt" (in the strip and in the recipient's key popover) instead of "no public key"
- A draft you opened from Drafts and popped out into a window without changing anything closes at once: no "Save your message?" question, nothing is written to the server (the window used to save the draft again when it lost the focus, so Discard wrote it twice); after "Discard changes" the Drafts list shows the draft again at once instead of staying empty until the next sync
- The tooltip of a recipient chip names the same key problem as its popover ("The key for ... can only sign, not encrypt", expired, revoked, no public key)
- A message that comes back into the editor with a named signature (after a failed send, Undo, a move into a window or a restore) keeps that signature when you save it as a draft or it is autosaved (the draft was saved without it)
- A draft that is open in a window is open in one editor only from the moment the window appears: opening it again from Drafts brings that window forward instead of opening a second editor, which could leave two edited drafts after Discard
- "Discard changes" when the opened version of the draft can no longer be found keeps your saved changes as the one draft and says so, instead of an error; the opened version is kept from the moment the draft is opened
- A send that the mail server refuses in its own technical words ("SMTP send failed: response error: ...") shows a sentence in your language first and the server's words as the detail
- Every header line of a message you send, save as a draft or keep in Sent is at most 78 characters, also for a long list of recipients with quoted names (a name is cut at a space inside its quotes only when nothing else fits) and for the header lines of attachments and pictures (a long media type or file name); a signed message is folded before it is signed, so its signature stays valid
- A plain-text message you read, reply to or forward keeps its layout: runs of spaces, an indent, a tab, an ASCII table and blank lines are all there in the reader, in the quote and in the plain-text part of the reply (the layout was lost when the text became HTML); mail that is already stored keeps what it has until it is read from the server again. The plain-text part of a message you write also keeps the spaces you typed
- Settings > Mailboxes > (mailbox) has a "Reply-to address": replies to the mail you send from that mailbox go to it (every message, its copy in Sent and its drafts carry the header; nothing is written when it is the mailbox's own address; a text that is not one address is refused with "Enter a valid email address")
- A recipient in To, Cc or Bcc can be dragged with the mouse to another of the three fields (the field it is dropped on is outlined); the change counts as an edit
- A draft that is open in the message pane is not opened a second time in a window (Shift, a double click of a changed draft, Shift+Enter, "Open in new window", the Edit button of the "Draft saved" message): the pane gets the focus
- A reply window keeps answering to its message after its first save: Reply on the same mail again brings that window forward instead of opening a second one
- A scheduled message can be edited in a compose window: Scheduled > Edit follows the setting "Open new messages in a separate window" (and Shift), and the Pop out button and Ctrl+Shift+O are there for a scheduled message in the pane too; its time stays paused while a window has it, closing the window without a change leaves the schedule as it was, closing it with changes asks, and a second Edit of the same message brings that editor forward
- Sending from a compose window keeps the message on screen: it is locked (nothing can be typed or clicked), the Send button reads "Sending..." and one message at the bottom of the window counts "Sending... n s" with Undo (it stays the whole Undo send time); Undo gives you the same message back, editable, with the text, caret, scroll position and undo history as they were, and the window closes by itself once the message has gone; a failed send unlocks it too. The "Sending..." message with Undo in the main window also stays the whole Undo send time instead of 6 seconds
- Settings > Keyboard shortcuts lists Ctrl+Shift+C / Ctrl+Shift+B (Cmd on a Mac) for adding Cc / Bcc while writing
- Ctrl+Shift+K (Cmd+Shift+K on a Mac) opens the command bar from anywhere, also from the message body and the signature and template editors, where Ctrl+K stays the link; Esc closes the bar and gives the focus back where it was, with the selected text still selected (listed in Settings > Keyboard shortcuts)
- In a window narrower than 1100 px, a message you write in the pane takes the width of the message list (at the smallest window the pane was only about 308 to 500 px wide): the list comes back, with its width as it was, when you close the message, press a folder (also the one that is open), start a search, press Ctrl+1 (Cmd+1) or make the window wider; the message stays open next to it
- Pressing Tab or Shift+Tab onto the All day switch (the meeting of a new message, the New event dialog and the other switches of Settings) scrolls it into view: in a low message window it used to stay hidden under the action row
- On a Mac, Cmd+Option+1, 2 and 3 make Heading 1 to 3 in the message (the key reports the character Option types, so the key itself is looked at); the Edit menu has "Paste and Match Style" (Cmd+Option+Shift+V), in the app's language, which pastes the clipboard text only
- The table tools bar no longer sits on the first row when the table is the first thing in the message: it goes below the table (or above the text area for a table as tall as the window)
- Undo in a compose window keeps the scroll position on every system (on Linux the text jumped to the cursor a moment after Undo); Esc from the picture toolbar keeps the picture selected on Linux too, so Delete removes it
- Closing the window of a scheduled message that you only looked at takes "Paused - editing" off its row in the Scheduled list at once
- Pressing Discard several times in a row asks once (a second question replaces the first instead of leaving its caller waiting), and nothing is removed from Drafts before you confirm
- A large encrypted draft opens in about a second or two instead of 14 seconds, and says that it is opening. A draft with 14 pictures (19 MB) took 14 seconds to open from Drafts with nothing on the screen (a minute in the debug build). Its pictures were read from the message one by one, each time decrypting-and-reading the whole message again, and the message list waited while it was decrypted. They are now read once, the picture data stays out of the steps that prepare the editor and comes to the page one request each (a single answer of 25 MB held the app for 0.3 seconds), and nothing waits for the decryption. The row shows a ring in place of its date at once, and the message pane shows "Opening draft…" (in the 8 languages) when the draft is not open after 100 ms; the app keeps answering meanwhile
- Saving a big draft no longer makes the app stop for a moment: the big pictures and files of a draft are sent one request each before the save, so no single request is big enough to hold the app (a draft with 19 MB of pictures held it for 0.3 to 0.5 seconds, the whole round trip of a click in another window was 530 ms)
- A message with many embedded pictures is read faster everywhere it is read (the sync, opening it, opening a draft): the pictures are put into the text with one copy of it instead of one copy per picture, and the encrypted text of an encrypted message is no longer sent to the page with the message (nothing used it; for a 20 MB message it doubled what the page received)
- With Meeting on in a low window, the header of the message you write comes to rest on whole rows when a field gets the focus (the row above it is no longer cut in half under the Send row), a soft shade at its lower edge says that more of it is below (the Where row was out of sight with no sign of it), and the body keeps 120 px instead of 180 so that To down to Where fit in the least window of 960 x 560 (the header showed 149 px, it shows 209)
- Opening a scheduled message for editing puts "Paused · editing" on its row in the Scheduled list at once, also on a Mac where the list used to be read again only some time later
- Undo in a compose window no longer shows the text at the wrong place for a frame or two before it jumps back (Linux)
- Discard changes on a draft you opened and changed puts the draft back also when another mail program had only marked the old copy as deleted on the server (the draft used to be gone then)
- A mail with a dark background no longer opens blank when it asks for a picture from a slow or unreachable server (with "Load content" on): the mail is shown and recoloured as soon as it is read, not when its last picture has arrived. Before, the message background button (moon / sun) "fixed" it, because pressing it recoloured the mail that was already there
- Clicking the notification of a new mail opens that mail wherever it is: the Other tab for newsletters and other bulk mail (it used to open the Inbox on the Focused tab, where the mail is not, and nothing opened), the Inbox of its own mailbox, the Snoozed list or its folder; the row is scrolled into view and selected. A search or a filter that hides it is left, a mail that already has a window of its own brings that window to the front, and a mail that is no longer on the computer says "This message was moved or deleted."
- Discard changes on a draft you opened and changed right away (before the first autosave) puts the draft back when another mail program had removed it from the server meanwhile (it used to be gone); when the draft is still on the server nothing is written
- On a Mac, the Edit menu item "Paste and Match Style" reads like the system's own item in Spanish ("Pegar con el mismo estilo") and Russian (no line break after "и")
- The website is shorter: the home, features, help and download pages keep what you need to decide and to get started, in all 8 languages
- The website describes this version: the features and home pages name CalDAV calendars, the limits are brought up to date (Print on macOS, the PDF preview on every system, Linux notification buttons, search on the server and folders that are created when missing are no longer listed as limits), and the help page explains the question macOS may ask about the local network when you print, in all 8 languages
- The README is short and points to the website for features, help and policies
- Undo after Send in the message pane next to the list brings the message back scrolled to where you were (it used to jump to the top; a message in its own window already kept its place).
- With "Reduce motion" on, the Focused / Other tab text could change size on every frame in a narrow list with a long language (the number then was not in proportion to the name); the size now settles.
- The website's "Make it yours" demo window is tall enough for its folder list in wide fonts and larger text sizes.
- The website's "Make it yours" demo window is tall enough for its folder list in Japanese too (its taller lines), at every text size and density.
- Calendar: the card of an answer to your invitation that was held back because the sender check failed no longer says "Attendee status updated in your calendar" next to "Your calendar wasn't changed".
- Calendar sync that stopped with "isn't available in this version of Hey Look!" (no sign-in client in that version, or the service's Calendar API switched off) is tried again at the next start instead of staying stuck until the switch is turned off and on.
- The small buttons of the app (the event preview's Edit, Duplicate, Save .ics, Delete and the answer buttons) are at least 24 px high whatever the font on the computer.
- Unsubscribe always tells you what happened, on Windows, macOS and Linux: the link shows a small ring at once and cannot be started twice; when the sender accepts the one-click request it says "Unsubscribed"; when the sender's page is opened in your browser (the request failed, the sender has no one-click, or the link was in the message) it says so and that you may have to confirm there; when the unsubscribe address is an e-mail address it opens the message to send and says "Send this message to finish unsubscribing"; when the browser cannot be started it says that and copies the link. The one-click request no longer waits for the system's long network timeout (it gives up after 5 seconds to connect and 10 seconds in all, then opens the page), and `startup.log` has one line per outcome (the sender's host only).
- Calendar: in the "Also show the calendars of ..." question of the side menu the e-mail address stays on one line (ending in an ellipsis when the menu is narrow, the whole address on hover), so the question no longer needs five lines with a long address or a wide language; the Japanese sentence is shorter.
- Reading a big mail again and again no longer makes the page of the main window grow on a Mac or Linux: the message frame is no longer given its document as an attribute (a second copy of the whole mail, and a navigation that WebKit keeps in the page's history) but the document is written into a frame of its own, in pieces, one frame for each open mail; the mail is in the frame before the first paint
- Deleting, moving or marking mail never hits the wrong message when the folder changed on the server (UIDVALIDITY changed, or messages were removed by another program): every action checks the folder first, says "This folder changed on the server, so nothing was done" when it did, and the folder is read again; a folder that was renumbered is rebuilt without losing flagged, pinned or snoozed mail, and a draft's server copy is found again by its Message-ID
- Save draft creates the Drafts folder when the mail server has none (as Archive, Trash and Sent are), and says so when it cannot find or create it instead of leaving the draft nowhere; "Restart now" for an update is no longer refused until the next sync after Drafts was recreated
- A filter "Move to Junk" on a mailbox that has no Junk folder is shown as unusable in Settings ("Move to Junk (no Junk folder)") and cannot be saved, and is skipped by the rules that are already stored
- A message that is due when you quit is sent once: the quit question, the log and the count of what was sent agree, and a message that the server accepted before the app was closed is not sent again at the next start
- The update check that was stored by an older version no longer names that old version as an update after you updated; one "Downloading…" notice shows when the update download is ready instead of two
- The text that says where a file was saved (the button "Save to …", "Saved a.txt to …" and the strip after "Save all") names the folder, not the whole path, for Windows paths such as `E:\QA\v107 saves` ("v107 saves") and drive roots ("D:")
- A failed secure connection (SSL/TLS or STARTTLS on a plain port) is explained in the language of the app, with the host and port, for IMAP and SMTP; the library's own words (such as "The token supplied to the function is invalid") are written to the log only
- Notification and list previews no longer start with "Xem thư này trên trình duyệt" typed with combining marks (NFD Vietnamese), Korean jamo or similar, and the "view in browser", "click here" and "unsubscribe" lines of Portuguese, Italian, Dutch, Polish, Turkish, Korean, Indonesian and Traditional Chinese newsletters are left out too
- Linux: the file pickers for PGP keys and calendar files list upper-case extensions too (`KEY.ASC`, `INVITE.ICS`)
- Security: updated the HTML sanitiser (DOMPurify) to 3.4.17, which fixes three advisories of 3.4.16 and older (a template-expression bypass in shadow-root output, event handlers left armed by an in-place hook, and an SVG animation guard skipped in XHTML mode); Hey Look! sanitises received and pasted mail with it
- A right-click on a link in a message no longer opens the link in the browser: it shows the link menu (Open link, Copy link address)
- A calendar that the service refuses to create (New calendar in Settings) now says that it could not be created, with the reason, in the language in use (it used to say "could not save" or "<name> is read only")
- Search in Settings: "AI" (also typed full-width) finds the AI Assistant in German and Russian too
- A port typed in Add account (IMAP and SMTP port) stays what you typed: the boxes are text boxes with a numeric keypad, so the arrow keys and the mouse wheel no longer add one to the number (an SMTP port 31501 was seen saved as 31502); an emptied box is empty (not "0"), only digits are taken and a number above 65535 is refused
- macOS: Settings > Notifications says "menu bar" instead of "tray" in "Keep running in the menu bar when the window is closed", "Menu bar icon badge" and "Starts minimized to the menu bar", in all eight languages (Windows and Linux keep the tray words)
- macOS: the Settings tab (and its place in Settings search) is called "Notifications & menu bar" instead of "Notifications & tray", in all eight languages (Windows and Linux keep the tray title)
- Linux: Ctrl+Q quits Hey Look!, the same way as Quit in the tray menu (the question about scheduled messages, the message you are writing and the messages still in their Undo time are handled first)
- Linux: Ctrl+Q also works while the focus is inside a Confidential message (it did nothing there, in the reading pane and in a message window)
- Search in Settings: typing "tray" (or "system tray") lists the Notifications tab and its keep-running, starts-minimized and tray-badge rows on every system, also on a Mac where they say "menu bar", in all eight languages
- A message written with no signature keeps the place of its signature region when it comes back: after a failed send, Send and Undo, Pop out, Save draft and opening the draft again, the text you typed below the region stays below it (it was moved above it, with an extra empty line, because a message with no signature left no trace of where the region was); the sent mail is unchanged

### Known limitations

- APT repository, Microsoft Store and Snap Store: not available in this release (download Hey Look! from GitHub or the website; it updates itself)
- Not tested by the project's QA with real accounts or real hardware; the owner checks these after the release and what he finds goes into the next version:
  - Google and Microsoft sign-in (mail and calendar) was tested with simulated sign-in servers, not with real Google or Microsoft accounts
  - Calendar: CalDAV sync was tested against simulated servers, not against real servers (iCloud, Fastmail, Baikal, Nextcloud, Radicale)
  - Confidential mail: hiding the window from screen capture (Windows Print Screen and Snipping Tool, macOS screenshots and screen recording) was not tested end to end with the real tools
  - Hey Look! was tested on Windows 11 (x64), on a MacBook with Apple silicon and on a KDE desktop in an ARM virtual machine; Windows 10, Intel Macs and macOS 11 and 12 are supported but were not tested
- macOS: each pop-out window you close keeps a small empty system window (about 0.2 MB) until Hey Look! quits
- macOS: the first time you print, macOS may ask whether Hey Look! may find devices on your local network; the system print window asks it, to find your printers, and Hey Look! uses the local network for nothing else
- Confidential mail: Linux has no screenshot blocking (the window is hidden from screen capture and recording on Windows and macOS only)
- Linux: notification buttons need a desktop whose notification service draws them, and the tray icon has no click action (use Open Hey Look! in its menu)
- Linux: the x86_64 release packages (AppImage, .deb, .rpm) were not installed or tested; the tests ran on an ARM virtual machine
- Calendar: some work or school organisations only let an administrator approve the Microsoft calendar permission
- There is no plain-text-only mode when writing a message
- Folders can be created but not renamed or deleted in Hey Look!

## 1.0.6 — 2026-10-18

Writing a message got much more complete and much safer, and messages can now be written and read in windows of their own. Nothing you write is lost to a crash any more, the message that goes out is built the way other mail programs build theirs, and the mail list, the mailboxes, the side menu and the AI Assistant got a number of long-wanted touches.

### Highlights

- Pop-out windows: write a message, or read a conversation, in a window of its own (Shift+click, double-click, or a setting that makes it the normal way)
- An Outlook-like rich-text editor: fonts and sizes, colours and highlight, lists, styles, tables, pictures, links, emoji and symbols, find and replace, text direction, a protected block for the quoted message, and paste options (keep source formatting, merge, text only)
- A side menu you can fold to a column of icons (Ctrl+B or Cmd+B); it folds by itself in a narrow window
- The message you write fits small windows: the formatting row and the text are always in view
- Nothing is lost: autosave to Drafts, a recovery copy after a crash, and Bcc, names and Reply-To are kept
- Translate long mail in parts, up to 60,000 characters, with Cancel (also for Summarize and Write with AI); AI messages that stay until you close them and take you to the setting to fix
- Right-click menus: on a conversation in the mail list, and on text anywhere in the app
- Mailboxes: your own order and a Display name
- Importance (High or Low) on messages you write, and Preview as recipient (Light or Dark)
- Dark theme: the top bar is tinted by your chosen colour
- Quit always ends, the tray and the window come back on Linux, and the app window runs under a Content Security Policy
- macOS: the app is signed with a fixed, self-signed certificate (not notarized)

### Added

Writing a message

- A formatting toolbar in one row (more controls move into a More menu when the window is narrow): font, font size (a box you can type a size into, or a list), bold, italic, underline, strikethrough, subscript and superscript, font colour and highlight colour with the Office palette (recent colours are remembered), clear all formatting, Undo and Redo. Ctrl+] and Ctrl+[ change the font size, Ctrl+= and Ctrl+Shift+= subscript and superscript, Ctrl+Space or Ctrl+\ clear the formatting, Alt+F10 goes to the toolbar. The signature and template editors have the same toolbar
- Paragraphs: align left, centre, right or justify (Ctrl+L, Ctrl+E, Ctrl+R, Ctrl+Shift+J), increase and decrease indent (Ctrl+T, Ctrl+Shift+T), line spacing and space before and after a paragraph, bulleted lists (filled circle, hollow circle, filled square) and numbered lists (1. a. A. i. I.) with a style menu on each button, a Styles menu (Normal, Heading 1 to 3, Quote, Code; Ctrl+Shift+S, Ctrl+Shift+N, Ctrl+Alt+1 to 3) and a horizontal line
- Text direction: Left-to-right and Right-to-left text per paragraph or list; an Arabic or Hebrew paragraph is right-aligned with its list markers on the right, and pasted right-to-left paragraphs keep their direction
- Insert menu: Table (pick the size on a 10 x 8 grid or in Insert table..., up to 20 columns and 100 rows; floating tools for rows, columns, borders, cell shading and a header row; Tab goes from cell to cell and adds a row at the end), Links (Ctrl+K opens a small dialog; a bubble under a link offers Open, Edit and Remove; Ctrl+click opens a link), Pictures (align, put a link on a picture, drag a corner handle to resize), Emoji (a picker; the system's own panel is named under it), Symbol (24 common symbols) and Date & time
- More menu: Change case (sentence case, lowercase, UPPERCASE, Capitalize Each Word, tOGGLE cASE; Shift+F3 goes round three of them), Find and replace (Ctrl+F finds, Ctrl+H replaces; matches are marked, Match case, Previous and Next, Replace, Replace all in one undo step; the signature and the quoted message are not searched) and Zoom (75 to 200 % of the editor only; nothing of it is sent)
- Paste options: pasting from Word, Excel, Outlook, Gmail, Google Docs, web pages and Apple programs is cleaned (Word's typed numbers and bullets become real lists, no Word styles, scripts, forms or web pictures come in). A small Paste options button after the paste switches the same paste between Keep source formatting, Merge formatting and Keep text only; open it with a click or by pressing and releasing Ctrl. Ctrl+Shift+V (Cmd+Shift+V on a Mac) always pastes text only, and a drop of text from another program is cleaned the same way. Tables pasted from Word, Excel or a web page stay tables
- Replies and forwards quote the original message in a block of its own that keeps its look (fonts, colours, tables, lists, alignment, right-to-left text, pictures), below your text and signature, with the "On <date>, <name> wrote:" line (or the forward header) above it. Typing, pasting and Enter while it is selected go below it, and Backspace and Delete next to it leave it alone. "Edit quoted text" turns it into ordinary text; Hide / Show and Remove are next to it. Scripts, forms, event handlers and external styles are removed, pictures from the web are not loaded while you write (they stay in the message you send), and pictures inside the original travel with the reply. A very large original (more than about 1.5 MB of HTML) is quoted as plain text
- Signatures and templates can have pictures (a logo from a file, 240 px wide at first, drag a corner to change it; a picture over 1 MB is made smaller, or refused with a message when it is still too heavy). In the message that goes out the logo is an inline picture, not an attachment
- Settings > Composing: Default font (new messages, replies and forwards start in Calibri 11 pt; the message is sent with that font and without extra space between paragraphs), When pasting from other apps (what Ctrl+V does), Open new messages, replies and forwards in a separate window, and Check for missing alt text before sending (off by default)
- Importance: mark a message High or Low (two buttons next to Confidential). The message carries the importance headers other mail programs understand; High and Low mail you receive shows a red "!" or a blue arrow in the list and a label in the reading pane (mail downloaded before this version shows no mark)
- Preview as recipient (Light or Dark) in the formatting toolbar shows how the message looks on a light or a dark background; it does not change what is sent
- Autosave: the message is saved to Drafts about every 30 seconds while you change it (the same draft is replaced, never doubled) and a copy is kept on your computer every few seconds. After an unexpected end, the next start asks nothing: every message that was open (also one that has only recipients typed in To, Cc or Bcc) is saved to Drafts by itself, and one toast that stays until you close it says how many messages were kept and where, with Continue writing (opens the newest) and, for several, Show all; a message that cannot be saved to the server (no Drafts folder, no connection) is kept on this computer and the toast says so, and a copy that stays on this computer for more than 30 days is removed. A message that is on the server already is never doubled

Windows of their own

- Write in a window of its own: hold Shift when you click New mail, Reply, Reply all or Forward (or press Shift+C, R, A or F), double-click a draft in Drafts, or use Pop out (Ctrl+Shift+O) in the message you are writing. The window shows the subject in its title bar, remembers its size and place, and keeps working when the main window is in the tray. Send shows "Sending… n s" with an Undo button. Closing a window with a message asks Save, Discard or Cancel; an empty one closes at once. Quitting or updating saves every window's message to Drafts first, and a message written in a window comes back in a window after a crash. The same draft is never open in two windows
- Read in a window of its own: double-click a conversation (or Shift+Enter, Open in new window in its right-click menu, the button above the message or the command bar), with Reply, Reply all, Forward, Archive, Delete, Flag, Mark as unread, Snooze, Summarize and Translate. Mail you archive, delete or flag there is done by the main window (with its Undo); the window says when the conversation was moved elsewhere. Up to 8 windows can be open
- Settings > Composing > "Open new messages, replies and forwards in a separate window" makes a window the normal way, and Shift then does the opposite

Mail list, mailboxes and menus

- Right-click a conversation (or the Menu key, or Shift+F10) for Reply, Reply all, Forward, Mark read or unread, Flag, Pin, Snooze, Move to, Archive, Delete, Move to Junk, Copy sender email and Copy subject; with several conversations ticked it works on all of them
- The browser's own right-click menu is gone. In text fields (the message you write, the search box, every setting) the usual menu with spelling suggestions, Cut, Copy and Paste stays. On other text (a message you read, a dialog, a notification) right-click for Copy and Select all, and Copy email address on an address; links in a mail have Open link and Copy link address. The Menu key and Shift+F10 open the same menus
- Mailboxes: drag a mailbox in the folder pane or in Settings to put them in your order, or use Alt+Up and Alt+Down (also in the mailbox's right-click menu); the order is kept
- Mailboxes: the Display name of a mailbox is shown in the folder pane, the list header and the command bar instead of the address (the address is in the tooltip)
- Side menu: the folder pane folds to a column of icons (the button at its top, or Ctrl+B / Cmd+B): each mailbox is its colour with its unread number, then the folders of the selected mailbox; names and counts are in the tooltips. With the pointer resting on the icons, or the keyboard focus in them, the full menu opens over the list for a moment. In a window narrower than 1100 px it folds by itself; your own choice wins over the width and is kept after a restart, except that an open menu never leaves the reading pane narrower than 440 px. Settings > Appearance > Side menu: Automatic, Always expanded, Always icons only, Reset to automatic
- In the dark theme the top bar is tinted by the primary colour you chose in Settings > Appearance (it was always the same dark grey)

AI Assistant

- Guidance: when Summarize, Translate or Write with AI cannot work, a message stays on screen until you close it and says what happened and what to do (the Assistant is not set up, the provider rejected the key, the address could not be reached, the model name was not found, the provider is busy, the answer could not be read, or it took too long). Its button Open AI Assistant settings opens Settings on the AI Assistant tab with the cursor in the field the problem is about, also from a message window or a writing window; Try again is there where trying again can help
- Translate: a long email is translated in full, up to 60,000 characters (it was the first 12,000), cut at paragraphs and then sentences into parts of about 8,000 characters that are translated one after the other and put together in the layout of the original. The notice says "Part 2 of 5"; Cancel stops the request and the parts not yet started; a part that fails on the network or with a server error is tried once more, and Retry goes on from the failed part without redoing the finished ones. Beyond 60,000 characters the first part is translated and a note says so
- Summarize and Write with AI show that they are running and have a Cancel button that drops the request to the provider; an answer that arrives after Cancel, or after you moved to another conversation or closed the message, is ignored

### Changed

- Languages: the Vietnamese, French, Chinese, Spanish, Japanese, German and Russian texts of the app and the website were reviewed again by language specialists (one word for one thing, consistent tone, short labels, spacing and punctuation)
- The app window runs under a Content Security Policy: only the app's own scripts run (no inline or remote scripts), and the app talks only to itself and to its own Rust side
- Quit always ends. The app waits at most 8 seconds for a window that does not answer, 45 seconds for one that is saving or sending, and 60 seconds for a question to you ("Quit and discard?"), then quits; the message you were writing is kept as a recovery copy and a message in its Undo time goes out at the next start. A question that has to be answered is shown in front, also when the window was hidden in the tray. If the app is still alive 40 seconds after the quit began, it is ended
- Linux: when the window comes back from the tray ("Open Hey Look!") the app checks that the page still runs and loads it again when it does not, instead of leaving a blank page; a web view process that ends is loaded again at once. The tray icon has no click action on Linux (the desktop's indicator service does not pass clicks on): use "Open Hey Look!" in its menu
- PDF attachments: on Windows the preview shows the PDF again (it was a blank "blocked" page); only a file that really is a PDF is drawn, and a file called .pdf that holds anything else says so. On macOS and Linux the preview shows the file with a note that PDF files open in your default app, an Open button (a temporary copy opens in your default app) and Save as. A link inside a PDF does nothing instead of taking the app window to a web page. If any preview cannot be drawn, the dialog says so and offers Open
- The preview of an attachment and the picture viewer open on top of the whole window (the Reply buttons of later messages were drawn over them); the focus moves into them, Tab stays inside, and Esc gives the focus back
- Insert link (button or Ctrl+K) opens a small dialog in the app with the address and an optional text, instead of the system prompt; Remove link is in it too
- Start: when the app cannot start at all on Windows (for example the WebView2 Runtime is missing or damaged) it says so in a message in the language of Windows, with where to get the runtime and where the log file is, instead of closing without a word; macOS and Linux write the reason to the log file
- Windows of their own (macOS): closing one is done in steps the log shows, a window closed before its page is up is never shown, two quick clicks on the same thing open one window, and the native window is finished by hand so a closed window does not stay listed
- Messages you send are built the way other mail programs build theirs: their own Message-ID with your address domain (the Sent copy has the same one, so replies reach the right conversation), the greeting to the mail server (EHLO) no longer contains the name of your computer, long recipient and References lists are wrapped to 78 characters per line, the plain-text version keeps links as "text (address)", bullets and numbers, quotes and tables, and an address that appears twice (also in different upper and lower case) is only sent to once. A message with only Bcc recipients can be sent (the To line reads "undisclosed-recipients")
- Attachments: the size is counted as it is sent (about a third more than the files) and the limit of your mail server is used when it tells one, so a message the server would refuse is stopped before sending with the real numbers; the limit is asked when a message opens and when files are added. File names are cleaned before sending (no folder part, no hidden or control characters, no reserved Windows names, a sensible length) and two files with the same name get a number
- macOS: the app is signed with a fixed certificate (self-signed, not notarized), so macOS keeps remembering which app may read your saved passwords across updates. Because the signature changes once, the first start after updating to this version asks about your saved passwords one more time

### Fixed

- A meeting is kept when a message is saved as a draft and opened again: the Meeting button stays on with its times, place and "Send invite" (also after a crash recovery, in a window of its own and after Undo); a private header of the draft in the Drafts folder carries it and is never part of a message that is sent
- The Send later popover, and every other popover and menu of the message, stay whole inside a small window (960 x 560 and lower): the presets, the date and time and the footer fit or scroll in one box, panels open above their button when there is more room, and the alt text popover of a picture is no longer cut off
- In the Send later popover of a low window, "Choose time" opens the time list also after the popover was scrolled (it did nothing and the popover jumped to the top); scrolling the window around it no longer resets the scroll of the popover
- The picture toolbar and the resize handles no longer overlap: the handles sit inside the corners of the picture, and the toolbar keeps clear of the picture's edges
- A picture that is made smaller and re-encoded (a GIF becomes a PNG) is named for what it is (photo.png), in the message, the draft and the sent message, and the notice says that the animation is not kept
- Summarize says when only the first part of a long conversation was summarized, like Translate does
- The notice "AI Assistant is not set up" goes away when you save the AI settings
- A screen reader reads Snooze as "Snooze" (the tooltip with its key, "Snooze (s)", stays)
- Choosing several pictures at once (the Picture button, a drop or a paste, and in the signature editor) puts all of them in the message, in the order you chose them, and the cursor is behind the last one; before, only the last picture stayed
- A picture file dropped on the message window follows Settings > Composing > Pasted and dropped pictures (in the message by default, attached when you chose that); the "Drop to insert in the message" and "Drop here to attach" areas still do what they say, and other files are always attached
- Generate a key (Settings > Encryption, and Set up encryption in a message): Esc, and a click outside the question "Close without a backup?", no longer open the save dialog of the backup instead of leaving the dialog; Done and the X ask once, Close anyway closes the dialog, and Back up now saves the backup so that Done closes it
- The Send later popover, the recipient suggestions and the menus of a message stay inside the window, above the picture toolbar (which steps aside while one is open) and above the notification at the bottom of the window, also when a picture is selected in a small window
- A reply or a forward made from a message whose subject or sender name holds a line break or another control character is sent with a one-line subject and clean names (the line break becomes a space)
- Discard removes the draft that autosave made, also when an autosave was still on its way to the server at that moment; before, a draft of the discarded message could stay in Drafts
- Writing at the smallest window size (the main window at 960 x 560, or the window of its own at its smallest): the formatting row and the text are always in view and the text keeps room for about eight lines. In a narrow or low pane the actions are one row of icons (Send, Discard, Attach) with a More actions menu, the fields above the message scroll instead of pushing it out, and many recipients or attachments get a box with a scroll bar. Suggestions, the Send later popover and the Sign menu are no longer cut off
- Drafts: Bcc recipients and the display names of To, Cc and Bcc are kept in a saved draft and come back when you reopen it (a reopened draft sent without its Bcc before); a reply you reopen keeps its In-Reply-To and References headers and stays in its conversation; a picture in it keeps its file name; saving or sending removes only that draft, not every draft of the conversation or a version saved in another mail program
- The copy in the Sent folder is exactly the message that was sent (it was two bytes shorter)
- Reply goes to the Reply-To address when there is one and says so under To (with a button to reply to the sender instead); Reply all adds the other people without repeating anyone, leaving out your own addresses; Reply and Reply all keep display names, also with a comma ("Doe, John")
- Reply and Forward no longer flatten the original: tables, colours, fonts, lists and alignment arrive as they were. Forward carries the attachments of the original (you can remove them before sending); pictures in the text stay in the text. The header lines of a reply and of a forward are shown as text, even when a name or subject contains markup
- Recipients: a person is in one of To, Cc and Bcc only (the first one that has them) and a note says where an address already is; an address with a quoted name such as "Doe, John" <john@example.com> stays one recipient, also when pasted or dropped; a list copied from a spreadsheet becomes one recipient per row; the Enter that confirms a conversion with a Japanese, Chinese or Korean input method no longer creates a recipient
- Pasting from a web page: pictures from the web are no longer fetched while you write (they are not pasted, with a short notice), and pictures that point to a file or a network path (\\server\share) are never sent as picture sources
- After pasting formatted text and choosing Keep text only or Merge formatting, the text no longer stays bold when it was pasted at the start of a paragraph, and what you type next continues in the format you had before
- macOS: Cmd+Shift+V pastes the clipboard as plain text in the message you write, in the signature and template editors and in To and Subject (it pasted nothing before)
- Ctrl+1 and Ctrl+2 with a button of the message toolbar selected no longer switches away and blanks the message you are writing
- Report, Snooze and the other buttons that need a selected mail are greyed out while a message is open and no mail is selected
- Writing in a window of its own: "Scheduled for ..." shows the Undo and View buttons in the main window again
- Add account: when the system keyring is locked or does not answer, the form ends after 30 seconds with "Your system keyring is locked or not answering. Unlock it (Passwords and Keys / KWallet) and try again." instead of waiting for ever, and Cancel works during the wait (nothing is left in the keyring)
- Settings no longer jump while you use them: in Settings > AI Assistant the model-list messages have a fixed place under Save, "Remove the saved key" is on the line of the API key label, and the Model box keeps its focus when the list arrives; in Add account and Settings > mailbox > Calendar the sign-in messages take turns in one place of fixed size under the button, and the focus goes back to the button when a sign-in ends
- Settings > AI Assistant: when saving fails (a locked key store, a file that cannot be written) the reason is shown under Save in all languages and what you typed stays; before, nothing was shown
- AI Assistant errors: an answer the app cannot read is one sentence in your language, not the raw reply of the provider; the message for an Assistant that is not set up says so in its title; an error about the connection no longer shows a password or a token that is part of the address in Settings; a failed translation in the message has an Open AI Assistant settings link
- A link inside a PDF attachment no longer takes the window away from the app: the window now stays in the app for every web address except the app's own (a link to another program on your own computer, such as 127.0.0.1, was let through before)
- The button that folds the side menu stays at the top of the menu while the list of folders scrolls, in the full menu and in the column of icons
- A message you deleted or archived leaves the list when its Undo time ends, also when the window was hidden to the tray at that time (it could stay listed until the next refresh); the list is read again when the window comes back
- The corner handles of a selected picture are cut off with the editor when you scroll the message, instead of showing over the To row and the attachments
- Closing a reply or a forward in which you typed nothing (Discard, or closing its window) no longer asks "Discard this message?"; a letter, an address or an attachment you added still asks
- The corner handles of a selected picture are no longer drawn over the Settings dialog or other windows: they show only while the message has the focus
- Find and replace on a Mac: the Replace row can be reached (a button with an arrow on the Find panel, a Replace item in the More menu, and Cmd+Shift+H); Windows and Linux keep Ctrl+H
- The Symbol popup is as wide as its grid (the last column was cut off) and its symbols are readable in the dark theme
- The More menu of the message toolbar fits the window, scrolls when it is longer than the room, shows a shadow where more rows wait, and keeps the row you reach with the arrow keys in view
- Save draft can no longer delete other drafts: when it replaces the previous copy of a draft, every message the mail server proposes is checked by its own Message-ID header first, so a server that ignores that search (and answers with every message) loses nothing; never more than 5 messages are removed in one replace, and if the check cannot be made the old copy is left in place (a stale copy, never a lost draft)
- macOS: the title bar of a window of its own (message or conversation) follows Light and Dark with the system again when the app theme is System; a message window opened in Dark mode kept a black title bar after the Mac went to Light. Every window now gets the title bar theme from one place when it opens, when you change the theme in Settings (Light and Dark too) and when the system changes (it was set once, by the window itself); the app checks every few seconds that each title bar shows what it should; the message window's page no longer fixes itself to the screen edge, which kept the colour under its title bar from changing
- A message with Meeting on in a small window: switching Meeting on brings the meeting row (When, Where) into view instead of leaving it cut through by the lower edge of the scrolling header, and a field that a focus or Tab scrolls into view no longer hides under the sticky action row

### Known limitations

- PDF files open in your default app on macOS and Linux (the preview offers Open and Save as); the PDF is drawn inside the app only on Windows
- Confidential mail: Linux has no screenshot blocking (the window is hidden from screen capture and recording on Windows and macOS only)
- macOS: a pop-out window that is closed leaves a small, invisible native window entry behind (about 1.4 MB each, not drawn); it is freed when you quit the app
- macOS: native notifications are not available yet; they need an Apple Developer ID, and macOS may not show banners for a self-signed app
- Linux: the app does not follow the KDE or GNOME colour scheme on its own; choose Light or Dark in Settings > Appearance
- Linux: the x86_64 release packages (AppImage, .deb, .rpm) are not covered by the tests, which ran on an ARM virtual machine
- Format Painter, AutoFormat and the mini toolbar are not included yet
- There is no plain-text-only mode when writing a message

## 1.0.5 — 2026-10-16

A few leftovers from 1.0.4: Cancel on an AI request, error messages that pile up, a mail that turns read after a failed Archive, the Junk folder and the 404 page of the website.

### Fixed

- Notifications and the mail list no longer show link markup from marketing mail: a plain-text part that starts with "[View in browser](https://...tracking address...)" gave a notification (and a list row) full of that text. Markdown links now show their text, "View in browser", "Unsubscribe", "Click here" and their translations are left out, and addresses, tracking tokens, image and reference markers, HTML entities and invisible characters are removed. When little readable text is left, the notification shows the sender and the subject only; the preview line is cut at about 100 characters on a word, never inside an emoji or a letter with accents. Mail already in the list is cleaned once at the next start; search still finds every word and address of the message
- Translate: Cancel now stops the request to the AI provider, not only the waiting, so a cancelled translation no longer keeps running (and costing tokens) in the background
- Many failed translations no longer cover the mail list and the reading pane: at most three notices of the same kind stay on screen, the rest are folded into one "more notifications" row with Dismiss all
- The notices about a translation (running, ready, failed) follow the language you choose, also when you change the language while they are on screen
- Archive and Delete: when the move is refused or you press Undo, the next mail that Hey Look! opened for you goes back to unread, if you did nothing with it in the first 10 seconds, and the selection returns to the mail you moved
- Junk: the Junk folder and the actions that move mail to Junk (Move to Junk, Block sender, the ! key) are hidden or greyed out, with the hint "No Junk folder", when the mailbox has no Junk folder. Archive and Trash stay, they are created when you first use them
- Updates: the "new version available" notice now appears when you start the app or come back to its window, also within a few hours of an earlier check, on every system. Before, a check that found nothing new made the app skip the next ones for 6 hours (1 hour after a failure), even after quitting and starting it again, and only Settings > About found the update (seen on a Mac, where the app stays open for days). Now starting the app checks again when the last check is 5 minutes old, and coming back to the window after 2 hours (15 minutes after a failed check). A busy or broken answer from GitHub (for example HTTP 429 or 500) is no longer taken for "no release": the update the app already knows stays and the check is repeated soon. The log (startup.log) now says, for every check, whether it asked the server or why not, and why a notice did not appear
- Writing a message: when you click another mail (or open one with the keyboard, a notification, a search result or the calendar) the message you are writing closes instead of staying in the way. An empty message is dropped; a message with text is saved to Drafts first and a Draft saved notice with Edit brings it back. If saving fails, the message stays open and your text is kept. While you write, no mail is selected in the list, so the buttons and keys for the selected mail (Archive, Delete, Flag and the others) cannot act on a mail you are not looking at
- Pasting a picture into a message: the small toolbar under the picture (Small, Medium, Large, Original, Alt text, As attachment, delete) no longer draws the Alt text label over As attachment, in any language or window width. Deleting the only picture no longer leaves a message you cannot type in, and Backspace under the signature no longer moves the signature block down: the signature stays in its place
- Writing a message: Ctrl+Shift+B only adds the Bcc field (it also turned the paragraph into a quote), Ctrl+K (Cmd+K on a Mac) in the text adds or edits a link, AltGr keys on German, Polish and other keyboards type their characters (@  { [ ] } | ~ €) instead of changing the paragraph into a heading, and Ctrl+Enter only sends (it also added a line break)
- Website: the 404 page (page not found) is written in the language of the address in all eight languages, including the top menu and the footer
- Website: "No ads" now stands next to "Free" and "No account" (home page, comparison table, features, download page, footer) in all eight languages
- Website: the live preview of the Appearance choices with Reading pane = Bottom no longer squeezes the mail rows on top of each other; the list scrolls, Compact is one line like in the app, and the folder column and long messages fit at every text size and window width

## 1.0.4 — 2026-10-16

Small fixes found while testing 1.0.3: event times, Archive and Delete errors, quick clicks on flag and pin, long texts in Settings, the macOS app menu and the website on phones.

### Fixed

- New event, Edit event and the meeting strip in a new message: when you change the start date or time, the end now moves with it and keeps the length of the event (an all-day event follows by days). Changing the end never moves the start; an end before the start is still refused when you save
- Archive, Delete, Junk and Move: Hey Look! now checks the target folder before it moves the mail. A missing Archive or Trash is created again where the server allows it. When the folder cannot be found or created (also when it was removed on the server after the last sync), the mail stays where it is, the "Archived" message goes away and the error shows within a moment. Before, "Archived" and Undo appeared first and the error came about 7 seconds later. Junk and other folders are looked up but never created
- Flag and Pin: pressing the button several times quickly now ends in the state of your last click and stays there, as Mark read and Mark unread already do
- Settings: long texts are no longer cut off with an ellipsis in any of the eight languages at a 960 px or 1280 px window (for example the default account in Russian, the Notifications choices and the PGP key list)
- macOS: About, Services, Hide, Hide Others and Show All in the app menu now follow the language you chose, like Quit; Show All is new
- Windows: when Windows refuses to show a notification, Hey Look! no longer hides the error. Send test in Settings > Notifications shows it, and the log (startup.log) gets a line saying the notification failed
- Translate (More actions > Translate to ...): a long email no longer looks as if nothing happens. A notice with a spinner and a Cancel button stays on screen until the translation arrives, and the message shows a Translating box (with the time that has passed) where the translation will appear. The translation goes on when you open other mail or folders; when it is ready while you are elsewhere, a notice with Show takes you back to the mail. An error (no answer within 180 seconds, a provider error, no API key) replaces the spinner and offers Retry. The AI Assistant no longer waits for ever for an answer
- AI Assistant: when the AI provider answers with an error, the message now says it in one short sentence, in your language, with the provider’s own words when it gave a readable reason (for example “The AI Assistant returned an error (503): upstream overloaded”), instead of the raw answer of the server
- Translate: the notice with the timer and Cancel no longer squeezes a long sentence (for example in German) into three lines in a narrow reading pane; the timer and Cancel move to their own line instead
- Test copies of Hey Look! (builds run on a separate data folder) no longer share the AI key, passwords and notification icon of the installed app: they use their own credential store name and notification id
- Website: the logo keeps its size on phones, the top menu folds into the menu button before it can touch the buttons, long German words no longer run off the page, and the Theme and Animations buttons are described with whole sentences in every language

## 1.0.3 — 2026-10-16

Hey Look! now speaks eight languages, dates and times have their own pickers, and more bugs found in testing are fixed.

### Added

- Languages: five more languages for the app, so there are now eight: English, Tiếng Việt, Français, 中文（简体）, Español, 日本語, Deutsch and Русский. English stays the default, and the language is always the one you choose; it is never taken from your computer’s language. Dates, times, the tray menu and notifications follow it. The new texts were written with AI help and have not been reviewed by native speakers yet, so they may contain mistakes
- The website is translated into all eight languages too: English at the root and one folder per language (`/vi/`, `/fr/`, `/zh/`, `/es/`, `/ja/`, `/de/`, `/ru/`), with a language menu on every page
- Date and time fields: the New event dialog, the meeting strip, Send later and the search filters no longer use the browser’s own date and time boxes. You type a date or time the way your language writes it, or pick it from a month grid or a time list; times follow the 12 or 24 hour setting of Settings > General
- A small support reminder: about once every two months (the first one 1 to 4 weeks after you start using Hey Look!, and six months after you press “Buy me a coffee”) a note says you can support the project. It waits for a calm moment (never while you write a message, with a dialog open, or while something is sending or downloading), goes away by itself after 15 seconds, and stays on this computer. Press “Don’t remind me again” on it, or turn off Settings > General > Occasional support reminder

### Fixed

- Adding an IMAP account whose server accepts the connection and then says nothing (for example a port that does not speak IMAP, with STARTTLS) now shows the secure-connection hint after at most 20 seconds, as for SMTP. Before it waited about 80 seconds and said “The mail server did not respond”
- Linux: saving an attachment when the Downloads folder is missing (never created, or moved away) now creates it; if that is not possible, or the folder cannot be written to, the files go to your home folder and Hey Look! says so. Before, the save failed with “No such file or directory”
- Update restart: when you press Restart now while a message is open and it cannot be saved to Drafts, a question now asks what to do: Keep writing (nothing restarts) or Restart and discard. After a discard the update toast no longer says the message is in Drafts
- Folders: a server folder is taken for the Sent, Drafts, Archive, Trash or Junk folder when the server flags it, or when its whole name is a standard one (English, German, French, Spanish, Italian, Portuguese, Vietnamese) at the top level or directly under INBOX. A folder such as `Trash-old`, `Archive 2019` or one inside another folder (`Old/Trash`) is no longer mistaken for it, and a flagged folder is no longer passed over for a plain one with a similar name
- Sending: when the server has no Sent folder, Hey Look! now creates one (where the server allows it) and keeps the copy of the sent message there. The send itself, Undo and Send later are unchanged
- The Send later popup stays inside the window when the window is 960 px wide or narrower: it moves sideways, scrolls when the window is short, and its buttons wrap
- Spanish: the Inbox folder is called “Recibidos” (as in Gmail and Apple Mail), so the name fits the folder list
- Mark read / Mark unread: pressing the button several times quickly now ends in the state of your last click and stays there. Before, the mail could keep switching between read and unread for a moment after you stopped clicking
- Moving quickly from one unread mail to the next no longer turns a mail you just opened back to unread a moment later: the mail list now ignores a refresh that was started before your last change

## 1.0.2 — 2026-10-15

Fixes for the mail list, the reading pane and Archive / Delete.

### Fixed

- With the Unread filter on, the mail you are reading no longer disappears from the reading pane (“Select an item to read”) a few seconds after it is marked read. The same happened under the Flagged filter when you unflagged the open mail (since 1.0.0)
- Archive and Delete now work when the server has no Archive or Trash folder, or one that appeared or was renamed after the last check: Hey Look! looks at the server, creates a missing Archive or Trash (where the server allows it) and moves the mail. If the folder cannot be found or created, the mail stays where it is and an error says so. Before, the mail was only hidden for a moment and came back, and the error showed after the success message; the action then kept failing until the next restart or sync (since 1.0.0)
- A filtered mail list (for example Unread with a few mails) no longer ends with “Download limit reached (500 mails per mailbox)”; that notice now appears only under an unfiltered folder that really reached the limit (since 1.0.0)

## 1.0.1 — 2026-10-15

New Inbox mail now arrives at once, Hey Look! speaks Vietnamese and French, and your Google and Outlook calendars can sync. Several bugs found in testing are fixed.

### Added

- Push mail: new Inbox mail arrives at once on servers that support IMAP IDLE (the account’s Server settings say Push or Polling). Servers without it, and the other folders, are checked as before at your interval (every 10 minutes while push works). Settings > Mailboxes > Reading & sync has a switch to turn push off
- Calendar: turn on two-way sync with Google Calendar or Outlook / Microsoft 365 (Outlook.com, Hotmail, work and school accounts) for a mailbox (Settings > Mailboxes > your mailbox > Calendar). Repeating events from those calendars are shown but can’t be changed in Hey Look! yet
- Languages: the whole app is now available in English, Vietnamese (Tiếng Việt) and French (Français). Choose it with the globe button in the header, on the Welcome screen or in Settings > General > Language; English stays the default. Dates, times, numbers, the tray menu and notifications follow the language too. The Vietnamese and French texts have not been reviewed by native speakers yet
- A button in the reading pane switches a mail between its original background and a dark one; your choice is remembered
- macOS: the Dock icon shows the unread number (the same count as the menu bar icon; cleared at 0; Settings > Notifications & tray > Dock badge turns it off)
- Settings > About: links to the Website, “Buy me a coffee” (the support page) and the Source code
- Signing in to Google or Microsoft has a Cancel button (mail and calendar); it stops waiting at once and nothing is added. If a Microsoft sign-in ends without access, Hey Look! suggests asking your IT admin to approve it

### Changed

- Mail is shown on its original background in every theme (the colours its sender chose), also in the dark theme, where 1.0.0 recoloured it dark. Use the new button to get the dark version
- Sign-in with Google: Google has not finished reviewing Hey Look! yet, so its sign-in page may say “Google hasn’t verified this app”: choose Advanced, then Go to Hey Look! (unsafe). Hey Look! says so while it waits. Until the review is done, Sign in with Google and Google calendar sync are limited to the first 100 people; when Google blocks a sign-in Hey Look! explains it and offers to add Gmail with an app password instead
- Behind the scenes: the release process is ready to sign and notarise the macOS app and checks every update signature before a release is published. Nothing changes for you until Apple signing is switched on

### Fixed

- A Google or Microsoft mailbox whose sign-in ended (access removed, password changed) failed quietly; it now shows “Sign in again” in the folder list and in Settings
- After a manually added IMAP account had downloaded its mail, “Downloading mails… 100 / 500” could stay on screen for good; it now disappears when the download ends
- Calendar: in an event’s … menu, clicking Edit, Duplicate or Delete with the mouse did nothing (since 1.0.0; the keyboard worked)
- Calendar: the start and end rows of the New event dialog are aligned
- An outgoing (SMTP) server that accepts a connection but never answers the secure handshake could keep Hey Look! waiting for good when you added an account or sent mail; it now gives up after at most 30 seconds and shows the secure-connection hint
- Add account no longer saves a mailbox whose SMTP server cannot be secured (the secure-connection hint now really stops the add)
- A mail server that answers unexpectedly to IDLE or to selecting a folder can no longer stop the app
- A Google sign-in that Google blocks no longer ends with an empty red box; it explains what happened. A blocked calendar no longer offers “Allow access again” when an administrator has to approve it, and calendar sync errors are shown in plain words with the details on a separate line

## 1.0.0 — 2026-10-14

First public release of Hey Look!, a fast, private desktop mail client.

- Many mailboxes in one place: Google and Microsoft (OAuth), iCloud, Yahoo and any IMAP/SMTP server
- Conversations, snooze, pin, flag, undo for archive/delete/junk, undo send and send later
- Search with filters and operators, Focused/Other inbox, Sweep (clean up by sender), filters
- Calendar invitations (accept/tentative/decline) and a local calendar (month, week and agenda views, reminders, `.ics` import and export); syncing with other calendar services may come in a later update
- OpenPGP encryption and signing
- Optional AI Assistant with any OpenAI-compatible endpoint
- Tray icon with unread badge and native notifications (Windows with action buttons, Linux without, macOS none in this version)
- New: Hey Look! updates itself. When a new version is out, agree once, keep working while it downloads, and the app restarts into the new version (it asks first while you are writing)
- Linux: links and attachments open through the desktop's `xdg-open` (then `gio`, `sensible-browser`) with the AppImage's own library paths removed, and a link or file that cannot be opened is reported instead of nothing happening; "Send test" reports a missing notification service
- Not tested on the release build (planned for 1.0.1 testing): Windows tray Quit while a message is in its Undo time, the installer run over a running app, link and attachment opening on Windows; on macOS the first-start steps and log out / restart with the app running.
- Linux new-mail notifications were verified on WSLg with dunst; behaviour with a minimised window was not verified.
