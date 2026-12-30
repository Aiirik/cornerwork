# Cornerwork Project Guide

This is the durable product and engineering reference for Cornerwork. Read it before planning or implementing changes. Update it when the product direction, architecture, or important behavior changes.

## Product purpose

Cornerwork is a glove-friendly boxing combo coach and workout timer for heavy-bag work, shadowboxing, kickboxing, pad work, and general striking practice.

The app should feel like a focused coach in the corner. It should reduce the need to touch or study the screen during a workout, keep instructions readable from a distance, and create useful variety without producing nonsensical combinations.

## Product lane

Cornerwork should remain:

- Fast to start without requiring an account
- Useful to beginners while still configurable for experienced users
- Clear enough to operate while wearing boxing gloves
- Reliable when installed as a mobile PWA
- Private by default, with normal preferences stored on the device
- Practical and training-focused, with optional game-like feedback that supports real technique
- Visually consistent with the established dark boxing-gym interface

Cornerwork is not intended to become a social network, competitive leaderboard, video-streaming platform, or replacement for qualified coaching. New features should directly improve workout setup, coaching, execution, review, or continuity.

## Design principles

1. **Workout reliability comes first.** Timer, phase navigation, audio, Wake Lock, and saved settings must keep working after every change.
2. **Glanceability matters.** The clock, current phase, and combination are the visual priorities during a workout.
3. **Audio should reduce screen dependence.** Spoken combinations and phase announcements must be understandable at realistic training volume and pace.
4. **Controls must be glove-friendly.** Primary workout actions need generous targets and must remain reachable on small screens.
5. **Advanced options should not overwhelm setup.** Keep common choices visible and place detailed controls in clearly labelled collapsible groups.
6. **Help controls are quiet and consistent.** Use the shared optically aligned help glyph beside labels, with clear hover, focus, and touch behavior.
7. **Mobile and desktop share behavior.** Layout may adapt, but workout rules and settings must remain consistent.
8. **Local-first is the default.** An account is optional. Saved workout presets, workout history, and completed program sessions sync through Firebase; general preferences remain browser-specific.
9. **Preserve user choices.** Existing local storage data and older saved workouts should continue to load when settings evolve.

## Product terminology

Use these labels consistently in the interface and documentation:

| Concept                          | Preferred label      |
| -------------------------------- | -------------------- |
| User-created configuration       | Custom               |
| User-created multi-round workout | Program Studio       |
| Guided one-time generator        | Quick Start          |
| Multi-session progression        | Training Program     |
| Editable starting configuration  | Workout Preset       |
| Main configuration drawer        | Workout              |
| Global preferences popup         | Settings             |
| Active work period               | Round                |
| Transition between timed periods | Phase                |
| Spoken and displayed sequence    | Combo or combination |
| Optional tactical theme          | Round focus          |
| Timed focus subdivision          | Structured block     |

## Current feature map

### Workout setup

- Workout type: Custom, Program Studio, Quick Start, Presets, and Programs
- Programs are grouped into Focus drills, Heavy bag, Shadowboxing, and Foundations tabs so users can browse predefined workouts by training purpose and equipment.
- Program Studio is a separate first-class workspace beside Custom. It creates locked programs with shared workout timing and an authored focus for each round, and includes its own saved-program library. Studio programs can be edited, deleted, shared as a workout link, restored through a Cornerwork backup, and synced when signed in.
- Program Studio timing and round-count controls use the same directly editable steppers as Custom, including five-second timing adjustments and one-second combo-timing adjustments. On phones, these controls use a compact two-column grid while preserving direct typed entry and usable step buttons.
- Selecting a program opens its details before loading a workout. Show every session, its teaching goal, individually completed sessions, the next suggested session, and allow the user to select any session.
- Keep program details compact: shared drill instructions belong in the program header, each selectable card contains only its own session details, and the selected card is the summary above the Start button.
- Program progress records exact completed sessions. Selecting or skipping ahead does not complete earlier sessions; completion is recorded only after the chosen workout finishes.
- Every program session can start with a fresh valid variation or replay the exact last-started variation. A stored variation seed reproduces focus placement, callout choices, coaching choices, and combo order while leaving generated bell noise unseeded.
- Programs are authored, focused workouts with a deliberate training method, progression, interval protocol, or fight structure. After loading one, lock its workout, combo, coaching, and focus controls while leaving the Workout Type section available so the user can switch away.
- Progressive Combinations, Technical Round Themes, Tabata Boxing, Punch-Out Intervals, and Fight Simulation belong in Programs rather than Presets.
- Presets are generic editable starting configurations built from the normal Cornerwork controls and combo library. Selecting one always reloads its complete default configuration; users must save the workout to keep their edits. Quick Start and Presets remain editable after loading.
- Focused bag programs can assign one sustained technique for a randomized block. Explain the drill once, then announce only each new assignment. Shuffle every available assignment before repeating one, avoid immediate repeats across shuffle cycles, and rebuild the order for every workout.
- Every focus drill offers separately tracked 10, 15, and 20-minute versions. The 10-minute version preserves the original two-round class format. Longer versions use two-round work blocks with short rests inside a block and a longer recovery between blocks.
- Focused programs currently cover jab variations, high-low straights, hooks, inside fighting, speed and power changes, defense and counters, and footwork entries. Their short on-screen directions must state what the boxer repeats.
- Dedicated focus drills do not use the normal random round-focus planner. Their assignment system governs every round, so their timeline pips remain unlabeled unless a future drill defines a genuine round-specific change.
- Quick Start generates a varied setup from duration, goal, main focus, skill level, equipment, round style, technique mix, and coaching preference, then leaves that setup editable
- Timing: rounds, warmup, round length, rest, and combo frequency
- The Workout timing grid includes an Edit coaching button that opens workout-specific coaching controls
- Training modes: Bag, Shadowboxing, and General
- Skill levels: Basic, Intermediate, and Advanced
- Included techniques: punches, body shots, defense, footwork, kicks, knees, and elbows
- Advanced combo setup: complexity, repeats, movement between combos, and unique rounds
- Allowed-combo selection and custom combo creation
- Optional round focuses and 30 or 60-second structured blocks
- On a first launch, Custom includes only Punches. Existing saved technique choices remain unchanged.

### Workout execution

- Endless is a separate workout type with its own focused setup panel. Selecting it must not reload the page or disturb the normal Custom, Program Studio, Quick Start, Presets, or Programs flows.
- Endless exposes warm-up duration as its only timing control. Levels, rests, callout cadence, skill, included technique categories, and maximum combination length follow one deterministic progression every run.
- Level 1 starts with 1:00 work and 0:20 rest. Work adds 0:15 every three levels and rest adds
  0:05 every four levels, capped at 5:00 and 1:00. Callout delay starts at seven seconds, drops
  one second every four levels, and stops accelerating at three seconds.
- Endless uses weighted points while preserving a separate move count. Jabs, crosses, feints, defense, and movement earn one point; hooks and uppercuts earn two; and every body punch adds a one-point bonus. A body hook therefore earns three points. The app does not claim to detect whether the user physically performed a move.
- Endless strongly favors one- and two-action combinations in its opening levels. As levels rise, medium and complex calls become more likely, but simple combinations always retain at least a 25% selection band so late levels remain varied rather than becoming exclusively difficult.
- Endless exposes the shared voice-coaching controls in its setup panel and uses its own motivational and recovery cue pools during a run.
- From level 3 onward, eligible levels have a 28% chance to become a punch-focused level. Focus levels are separated by at least two normal levels, never repeat the previous focus type, and may emphasize jabs, crosses, hooks, body punches, or one repeated combination for the level. Defense and footwork may be sprinkled into normal combinations but never receive a dedicated Endless focus level.
- Endless has no final level or target score. Clearing a level starts its generated recovery, then the next level begins. When paused, the primary Resume control shows the current points beside “Hold to end run”; holding it ends the run. There is no separate End run button and no restart action.
- Endless reuses the normal Cornerwork workout engine, including speech, sounds, coaching, stance, display settings, pause/resume, Wake Lock, and completion history. Previous- and next-phase controls are hidden and disabled in Endless because levels must be completed in order. Its warm-up uses the normal phase pip, and its level markers use centered `Lvl N` labels. It requires no camera, microphone, pose tracking, recording, or network opponent.
- Endless uses the standard `Warmup` heading, shows `Endless mode` in the shared phase row before the run begins, and describes its recovery countdown as `Next rest`.
- Endless refreshes from workout, score and coaching changes. Keep its controls idle in other modes and while hidden. Returning to a visible page refreshes the current values without restarting the timer.
- On mobile Big clock and Circle layouts, combo callouts stay visually centered between the top-aligned clock block and the fixed content below it. Callout font scaling preserves that center point. Endless omits its redundant `Endless` summary pill while retaining skill, upcoming move count, and next-rest details.
- Endless omits the redundant `No finish line` and levels-cleared line below the clock. Current level progress remains available in its level timeline, and points appear in the shared Combos and Moves line without adding another row.
- Endless offers Basic and Advanced progression. Both add 0:15 work every three levels and 0:05 rest every four levels. Basic uses Basic difficulty for Levels 1–5, Intermediate for 6–11, and Advanced from 12 onward; Advanced uses Basic for 1–2, Intermediate for 3–6, and Advanced from 7 onward. Maximum combination length advances every three levels; callout delay advances every four levels from seven seconds to a three-second minimum.
- On mobile Big clock and Circle layouts, the summary pills, round or level pips, primary controls, and audio note form one shared bottom-anchored footer in every workout mode. The callout area flexes into the remaining middle space, so removing mode-specific text cannot lift the controls.
- Endless keeps the normal workout geometry in each layout. It does not add a separate status board; only Points are added to the existing workout-stat line. Switching workout types also preserves the user's active display layout and sizing preferences.
- Ready, warmup, work, rest, and complete phases
- Spoken round announcements followed by the configured start sound. Focused-drill briefings play once during warmup, scheduled to finish ten seconds before its end using recorded clip durations or a conservative device-voice estimate. If warmup is absent or too short (or the voice overruns), finish the briefing before the opening bell and work countdown. Keep the briefings separate from round announcements and resume them only if unfinished.
- First combo hidden until the round announcement and start sound finish
- Randomized compatible combos with duplicate avoidance and optional repeats. Some repeats a newly selected combo once about 20% of the time; More repeats each selection twice.
- Optional spoken coaching reminders are scheduled inside the normal gap after a combination, without overwriting either combo display line or extending the next-call deadline. Leave enough time to perform the combo before a reminder; defer cues that are too long for the gap. Explicit between-combo movement directions retain their own visual and spoken callout.
- Final-seconds warning and configurable round bells
- Punch-out intervals, round focus labels, progress markers, and completion statistics
- Keep labels and controls throughout the app free of text selection and touch callouts. Allow selection, copying and pasting in editable fields. Holding the paused control must perform a single reset or end the Endless run, even if the user keeps holding after the action completes.
- Render the clock using the bundled clock font selected under Settings > Display. Keep each numeral in an equal-width slot so countdown digits never shift the clock, while preserving the selected font's native colon glyph without reconstructing or transforming it. League Spartan is the default. Montserrat, Barlow Condensed, Allerta Stencil, and Keania One are bundled alternatives.
- Start/pause, previous phase, next phase, and hold-to-restart controls
- Remappable keyboard shortcuts and screen Wake Lock while running
- Big clock (stored as `standard` for compatibility), Circle, Compact, and Landscape main-page layouts with the same workout information and controls. Landscape gives the clock and callouts independent equal columns above the shared footer, so taller callouts do not move the clock statistics, and can swap their sides. Phones retain the choice of Big clock or Circle upright and switch to Landscape sideways automatically. Desktop retains its manual selection and optional Auto layout, which uses Landscape when the workout area is at least 760 by 480 CSS pixels and Big clock below that threshold.
- Callout size is a preferred maximum in every layout. Long primary or secondary text shrinks together within the reserved callout area so it cannot cover the clock, timeline, or controls. Fit the actual text and full line metrics, including descenders, after the clock size settles; callout content never contributes overflowing bounds to whole-workout scaling. Refit when the text, layout, viewport, or size preference changes.
- Stats size adjusts the timing preview and live workout counts together. It defaults to 85% on small screens and 100% elsewhere until the user picks a size on this device. Keep this preference independent of saved workouts.
- During rounds in Big clock and Circle layouts on phones and desktops, the round label, countdown, stats, and time-left block stay top-aligned while the callout area flexes and the footer remains anchored below it. Clock placement is not user-adjustable. Large phone clocks may grow close to the screen edges, but invisible equal-width digit slots must not trigger whole-workout scaling, add top spacing, or shift the timeline and controls.
- Ease the Big clock and Circle displays between the centered and active round positions. Measure the new layout before applying any visual transforms. Keep the footer fixed and the timer and announcements independent of the animation. Skip the movement when the user prefers reduced motion.
- Remove visible font-leading above the timer by lifting only its rendered numeral and colon glyphs inside the unchanged timer box. The viewport fitter must measure the stable timer box rather than those lifted glyphs so clock sizing cannot introduce extra whole-workout scaling.
- When the selected clock size would exceed the available workout space, cap the clock font size against the same layout measured with a small clock before scaling the complete workout. This preserves the rest of the interface at its baseline size while keeping the clock as large as the current viewport permits in Big clock and Compact modes.
- Full round-focus labels wrap to two lines inside timeline pips, with an optional compact abbreviated-label display setting

### Saving and continuity

- Browser-local storage keeps app preferences, custom combinations, saved workouts, Studio programs, repeatable variation seeds, workout history, program progress, and panel state available on the current device.
- Saved workouts and account controls remain visible at the bottom of the Workout panel and are not part of its collapsible tab state
- Optional Google sign-in and Firebase syncing for saved workouts, workout history, custom combinations, the current Custom setup, Studio programs, repeatable variations, and completed built-in program sessions. Display, audio, accessibility, icon, layout, shortcuts, and panel-state preferences remain device-specific.
- Workout history merges by stable entry ID across devices, retains at most 500 entries, and carries a synced clear timestamp so removed history does not reappear from another device.
- All account data uses one versioned `cornerwork-sync` Firestore document, one snapshot listener, and one retrying write queue. The first sync automatically merges the earlier saved-workout, history, progress, Studio, and user-data documents into the unified bundle.
- Coaching reminders, cue frequency, recovery instructions, and guided-beginner choices are included in saved and shared workouts
- Saved-workout notes, favourites, duplication, search, links, and QR sharing
- Backup and restore for local settings, workouts, Studio programs, repeatable variations, custom combos, history, and program progress
- Share links import a workout only after the user chooses Save or Use

### Additional tools

- Technique catalogue with searchable move cards, selectable practice steps, and an original depth-tested articulated 3D training athlete. The model uses fixed bone lengths, two-bone IK, continuous skin surfaces, staggered stance, independent hip/shoulder rotation, and physically handed palm/thumb frames. The lead glove is red and the rear glove blue. Orthodox lead-side views face left so the left arm is nearer the camera; southpaw reflects the same model. Straight grip close-ups show the medial thumb from above; compact hooks and uppercuts use the boxer’s palm-side view. The close-ups use the same glove geometry as the full figure. Keep the overhead footwork diagrams and mirrored stance controls independent of workout settings. The thumbnail atlas and individual lightweight motion sheets are generated from the detail renderer by `node .github/scripts/generate-technique-artwork.mjs`; regenerate them whenever poses or artwork change; use new filenames for changed sheets to avoid serving stale images from older installed service workers. The Fighting stance lesson starts with feet set and gloves lowered, then bends the knees, tucks the chin, raises the guard, and settles into the standard guard used by every other lesson. Explicit Play demo uses the original interpolated live 3D renderer on desktop; on touch and narrow screens it moves a native HTML image inside a clipped viewport using one independently decoded motion sheet per technique. This avoids canvas repaint dependence and the large four-atlas textures. The clock begins once artwork is ready; both paths advance instructions after drawing the pose, support explicit reduced-motion playback and never start automatically. Mobile has a live fallback if the image fails. Tests check screenshots of the actually displayed viewport rather than only canvas backing-store pixels. Body shots lower the athlete through knee/hip flexion and aim at a distinct body-height target, recovering to the original stance. The top-right lesson control is Back, while closing the catalogue returns to Settings. Lesson details have aligned two-column headings, equal-height instruction steps, explicit play and three direct step controls, plus a device-local target selection (None, hanging bag, XXL-style freestanding bag, or BOB-style dummy). Original equipment-only raster artwork is generated by .github/scripts/generate-technique-targets.py and composited as a separate static DOM layer over the same undistorted stage on both renderer paths; do not change or regenerate boxer poses or motion assets for equipment/layout changes. Targets mirror with stance, preserve body/head levels, use a translucent reference for front and close-range diagrams, and an overhead footprint for footwork. The overlay hides in glove close-ups. Target illustrations are approximate reference guides, not collision simulations or exact manufacturer models. The renderer reuses a single WebGL context and falls back to depth-sorted Canvas 2D using the same geometry. Instructional references: Boxing Canada Competition Introduction (p. 40), Boxing Canada Instruction Beginners (2024, pp. 59–66), England Boxing Coaching Handbook Part 1 (stance and guard). The figures are original training illustrations, not photographs or motion capture. Motion revision 2 retains the approved player and target UI; a preparation/delivery/recovery trajectory drives body rotation and curved wrist paths, with short palm-in hooks, compact knee-loaded uppercuts, level changes before body punches, the roll moving under and across, and round kicks lifting, extending and rechambering. The rear foot follows an actual arc around the lead foot in the pivot. Motion arrows sample the same projected joints as the figure. The approved pre-motion-revision build is preserved in branch `backup/technique-catalogue-v1` (6b71ec6). Further references: England Boxing Coaching Handbook Part 1 (pp. 73–79, including photographic demonstrations of head/body punches, hooks and uppercuts), Boxing Canada Competition Introduction (pp. 44–47), and Tony Jeffries’s hook orientation and uppercut instructional videos. The catalogue deliberately teaches the compact thumb-up hook variation, not the only possible hook grip.
- Workout history and streak statistics
- PWA installation and offline support
- Appearance, accessibility, audio, and display preferences
- Display preferences include a gear-opened icon gallery generated from the default artwork and every valid folder inside `assets/icons`. Each folder name is used unchanged as its gallery label. The selection updates the in-app header, browser icon, Apple touch link, and active manifest. Phones may require removing and reinstalling an existing Home Screen app before its operating-system-cached icon changes.
- The Default logo layout in 2.0 uses the original stacked Cornerwork logo from `assets/icons/Header-icon.webp`. In Default, the root icon set supplies the favicon, browser icon, manifest, and iPhone Home Screen icon.
- Safari-facing favicon and Apple touch links use versioned root aliases generated from the default root icon set. Bump those alias filenames when the default artwork changes because Safari may retain webpage icons separately from normal website data. Keep a root `favicon.ico` fallback generated from the same artwork.
- Public link and browser suggestion previews use the separate 1200 x 630 `assets/icons/social-preview.png` artwork. Keep this wide branded image distinct from the square favicon and install icons, and update its cache-busting metadata whenever the artwork changes.
- The Legacy logo layout preserves the framed selectable app icon with Corner and Work stacked beside it. The App icon selector is shown only in Legacy, retains the user's selected theme while Default is active, and includes a saved header-only shape choice. Square is the default, while Circle clips the Legacy header frame and artwork without changing the browser or installed app icon.
- On mobile, the header order is Workout, brand, volume, then Settings, with the brand anchored to the true horizontal center of the screen. Desktop keeps the brand on the left and its controls on the right.
- In the iOS Home Screen app, keep the header below the status bar fade. The stage and both panels use the same total header height. Short landscape screens keep the full workout area.
- Interface controls use the shared `assets/icons/ui-icons.svg` sprite so volume, settings, navigation, fullscreen, favourite, completion, selection, and delete icons render consistently across browsers and devices. Do not replace these with Unicode symbols or emoji.
- The Settings footer identifies the creator and shows the short Git commit for the deployed build. The Pages workflow stamps this identifier automatically so it never requires a manual source edit.

## Behavioral invariants

These rules are easy to break and should be deliberately verified after related changes.

### Timer and phases

- Phase order is Ready, optional Warmup, Round, optional Rest, next Round, then Complete.
- Previous and Next move one phase at a time.
- Workouts may define a per-round rest schedule. Time remaining, total duration, phase navigation, history, saving, and sharing must use that schedule rather than assuming every rest is the same length.
- Pausing stops timers, combo cadence, and active speech.
- Tap clock to pause or resume is optional on primary-touch devices; it does not lock Previous or Next. Mouse/keyboard desktops hide the setting and ignore its stored touch preference. With Stay paused enabled, navigating a paused session must leave the clock and announcements idle until resume.
- The resume countdown is cancellable and outside the workout log. Extra rest extends the current break only. Preserve the original schedule for future rounds and replays. Extra rest has an optional device-local keyboard shortcut that works in running and paused breaks.
- Holding the paused primary button for 1.2 seconds resets the entire workout.
- Workout time remaining includes the current phase and all remaining work and rest periods.
- Settings that define a workout are locked while a workout is active.

### Combo generation

- The ready screen always displays Workout ready. Configuration changes may prepare a combo internally, but must not reveal it before Start.
- A combo must match the selected skill level, complexity, included technique types, and allowed-combo list.
- Training mode and active focus adjust selection preference without allowing incompatible combos.
- The same sequence should not be selected twice consecutively when alternatives exist.
- With Unique rounds enabled, used-combo memory continues across round breaks until the compatible pool is exhausted.
- Focus planning is built when Start is pressed. Focus labels are not revealed on the ready screen.
- Structured blocks announce focus changes and then resume the combo cadence.

### Combo library and background picker

The 350 selectable built-ins comprise 55 original sequences and 295 additions in `assets/js/combo-library.js`. The three Endless-only entries stay separate. Additional sequences use existing spoken moves, including both stances. Keep their code-based IDs stable across edits. Training references include [ExpertBoxing’s basic combinations](https://expertboxing.com/7-basic-boxing-combinations), [Evolve’s boxing combinations](https://evolve-mma.com/blog/15-basic-boxing-combinations-you-should-master-first/), [pull-back drills](https://evolve-mma.com/blog/10-pull-back-combinations-for-boxing/) and [kickboxing and Muay Thai combinations](https://evolve-mma.com/blog/25-basic-kickboxing-muay-thai-combinations-you-should-master-first/). The library combines standard patterns with authored variations and uses Cornerwork’s own movement vocabulary. Training never depends on fetching reference pages.

Allowed combos and the timer share technique, skill and complexity limits. Low allows three movements, Medium five and High nine. Keep explicit selections intact when adding new entries. A null selection enables all compatible entries. Searching narrows bulk actions to matching entries. Custom entries outside the filters remain editable.

Settings → Display → Background keeps a device-specific choice of photo, colour, and style in `cornerwork-settings`. Arena is the default when there is no saved choice. High contrast overrides the training background without changing the saved selection. Keep the photo assets and combo module in the offline cache.

Settings → Display → Enhanced effects is off by default. The gear opens individual switches and previews for round pip fill, round title fade, celebrations, button shine, bar shimmer, chalk dust, bar flames, marker pulse, callout pop, sparks, side streaks, and tap feedback. Effects use the selected app accent and fixed subtle motion. Keep these choices on the device, outside saved workouts. Sparks, dust, and side streaks loop while the ready screen or running workout is visible. Stop their motion when paused, hidden, or covered by settings. Respect Reduce Motion and high contrast.

Round pip fill uses the phase deadline to fill the current pip from left to right at full height. A focus label sits above the fill, and a theme-coloured outline identifies the active pip. The warmup pip clears when the first round starts. The rest pip is narrower and matches the height of the round pips. Replaying a completed round starts its display progress over while keeping the round credit. The Big clock bar shimmers over remaining time; if flames are enabled, an animated fuse flame and short trailing tongues track the exact deadline boundary, with a long molten gradient ahead and a dark cooling ash trail behind. Independently changing translucent flame volumes use a 96-frame atlas played over 3.8 seconds, with stable roots, softened dissipating tips and small upward disturbances; rising smoke uses its own 64-frame atlas; the ember pattern anchors to the fixed right end of the track so glowing coals appear and cool in place as the flame moves away. Never tilt a single flame image back and forth or tile flames across the spent section. Regenerate the atlases with `node .github/scripts/generate-fuse-animation.mjs`. The preview animates the same burn front. Freeze the flames on pause and clear them outside rounds; reduced motion uses a still illustration. These effects follow the timer bar’s visibility setting.

Marker pulse and round title fade are independent of the pip fill. The training log credits each timed round once. Skips and repeats cannot award new progress. Celebrations shows a brief progress check during a break of at least four seconds when there is room below the stats. Small layouts keep the marker feedback. The recap fills a segment for each completed round and reveals the boxing glove medal after a full workout. Endless shows the medal after a run with at least one cleared level. The isolated previews leave the workout and preferences intact.

### Audio

- Voice volume follows the main workout volume.
- Advanced coach options are off by default and stay on this device. Coaching level chooses the complexity of reminders. Aggressiveness chooses Friendly, Firm or Hardline delivery. Hardline requires confirmation on selection and includes profanity. It uses the existing reminder cadence and mute control. The preview uses the selected voice.
- Number speed and word speed are independent.
- Number format applies to punch-based variations as well as standard punches. A jab feint displays
  as `1 Feint`, speaks as “One feint,” and uses `Jab Feint` only in name format.
- Bundled coach playback must use the broadly supported Web Audio sprite path. A failed optional
  audio enhancement must never silence bundled or device voices.
- Bundled combo tempo changes use native media playback with pitch preservation enabled. If that
  path is unavailable, playback falls back to the reliable Web Audio sprite path.
- Bundled round announcements and coaching cues play at the recording's natural speed. Explicit
  number and word rates are only applied to combo readouts.
- Voice settings show only the selector for the active voice type.
- Normal combo frequency begins after the complete spoken combination and any attached coaching cue finishes.
- iPhone and iPad speech rate is compensated so it better matches desktop playback.
- Round announcements use normal announcement timing, not combo readout speed.
- The three clapper styles share three recorded strikes in `assets/sounds/clapper.wav`. Warm the samples on audio unlock, use the audio clock for hit spacing, and keep a local fallback so a failed load cannot delay the warning. Keep the WAV in the offline cache.
- Warning audio plays once per round at the configured threshold (including a short round that starts at the threshold), even over an active callout, without interrupting the coach or restarting cadence. Persist that warning state across pause and recovery. Use a tone if clapper playback itself fails.
- Warning, round-start, and round-end effect volumes each range from 0–250% in 5% steps. The 75% baseline reproduces the old 100% level; above it use progressive gain and dynamics to increase actual loudness. A shared soft peak ceiling protects overlapping effects. The main workout volume and coach voices remain independent. Migrate older unversioned saved sound volumes once, preserving explicit boosted choices; resets use 75%.
- Custom workouts, Quick Start, Presets, and Programs all use the same configured round-start, final-warning, and round-end sound sequence. Starting a workout unlocks one reusable audio engine so delayed program instructions cannot prevent later bells on mobile.
- Sound tests must use the currently selected fine-tuning values.

### Mobile layout

- The complete workout display scales down as one unit when the available window cannot contain the selected clock and callout sizes.
- Compact layout reorganizes the same phase, timer, callout, statistics, timeline, and controls without removing workout functions.
- Resizing, rotating the device, or changing display-size settings must not introduce page scrollbars or push workout controls offscreen.
- Activating an updated service worker must not reload an open setup or workout. The updated app loads on the next normal launch or navigation.
- The main workout must fit inside the visible mobile viewport without the top being pushed offscreen.
- Normal page scrolling and overscroll are suppressed during the workout interface.
- Floating dropdowns use the browser’s popover layer above glass panels. The fallback anchors each menu to its own select wrapper inside the scrollable panel.
- The Workout drawer and Settings popup must scroll internally when their content exceeds the viewport.
- The volume panel overlays the interface instead of pushing controls or content.
- Pinch zoom stays locked during workouts to avoid accidental scaling.
- Desktop behavior must remain stable when a fix targets mobile.

## Runtime architecture

Cornerwork is a static application with no build step.

```text
cornerwork/
├── AGENTS.md                 Repository workflow rules for coding agents
├── PROJECT_GUIDE.md          Product direction and behavioral reference
├── README.md                 Public project overview and setup
├── CONTRIBUTING.md           Contribution expectations
├── .github/workflows/        GitHub Pages deployment
└── dist/                     Complete deployable website
    ├── index.html            Semantic page structure and controls
    ├── manifest.webmanifest  PWA metadata
    ├── sw.js                 Offline cache and update handling
    ├── v1/                   Comparison copy of the 1.0 interface and engine
    └── assets/
        ├── css/
        │   ├── app.css       Core interface and responsive layout
        │   ├── features.css  Enhanced tools and component styling
        │   ├── training.css  Version 2 workout shell, dial and controls
        │   └── effects.css   Optional lighting, motion and style controls
        ├── js/
        │   ├── combo-library.js Additional boxing and kickboxing drills
        │   ├── app.js        Timer, combos, audio, settings, persistence, and sync
        │   ├── training-session.js  Quick Start timing and session accounting
        │   ├── bootstrap.js  Early mobile behavior and enhancement loader
        │   ├── enhancements.js Additional workout types, tools, history, and UI
        │   ├── endless.js     Endless workout setup, progression status, and manual end control
        │   └── icon-themes.js App icon discovery and gallery rendering
        └── icons/            Browser and installable-app icons plus addition guide
```

### Version 2.2

- The desktop workout panel slides with the grid so the timer stays centered in the available space. Resolve `panelStartup` and `panelOpen` from browser storage before the first paint. Keep both preferences out of synced workouts. Full screen temporarily hides the panel, and the mobile drawer works independently.
- Desktop auto-close and both reopen options default to on. Close on start or resume, reopen on pause or stop as selected, and treat finish and reset as stops. Rest and the bell between consecutive rounds are part of the running workout. Preserve manual adjustments between transitions and keep automatic changes out of the remembered launch position. These preferences stay in this browser.
- Everyday workouts groups Custom, Quick Start and Presets. Training tools groups Programs, Studio and Endless. The Start screen shows only Start workout. The full workout audio test lives exclusively in the header volume panel. During training the regular phase controls return.
- Quick Start asks for duration, goal and equipment. Advanced options contain the other five choices. Preserve the exact timed budget for every selection, including warmup and all intervening rests. Pre-round announcements and opening bells stay outside timed phases.
- First boxing workout is a ten-minute Shadowboxing program with a Quick Start shortcut. It uses the shared program loader, three ordered focuses and lesson-specific names plus numbers without overwriting display or voice preferences. Contextual reminders use the existing recordings and respect the coaching and voice controls.
- During timed rests, the pace choice adjusts the next round’s callout delay by one second. It carries through the session and resets on restart. It leaves saved timing, fixed focus drills, freestyle, punch-out bursts and Endless unchanged.
- Timer ticks accumulate total seconds and work seconds separately. Repeating a round adds time, and reaching zero credits its number once. The paused Finish early action confirms a partial save. Skips never credit a round. Zero-work sessions leave history untouched. Program completion requires every round. Existing history records have no measured work split and keep their original totals.
- Run `node .github/scripts/test-training.mjs` to verify timing budgets and workout accounting.

### Version 2.1

The ready screen for timed workouts previews warmup, rest and total duration. Varying breaks show “Varies”. The live counters return after Start. The rest countdown and heading are yellow in every layout. Normal breaks say “Rest”. Longer scheduled recoveries and Endless level breaks keep their specific headings. Rest shows the upcoming duration and any planned focus, using the first block for structured rounds.

The steady amber frame shares the enabled clapper threshold. Its warning color is local to the frame so the round heading and progress indicators keep their training colors. It starts below the header, respects device safe areas and lets taps reach the controls. In the iPhone Home Screen app, inset the frame and round its lower corners to clear the physical screen mask. Tap clock to pause or resume is a device-local switch under Display, shown only on primary-touch devices, off by default, and available during active and paused workouts. Preserve existing gloveMode values as the saved clock-tap preference. No ready-screen shortcut or navigation locking.

The timer aligns updates to the phase deadline using `performance.now()`. Preserve the fractional second across pauses, process crossed warning thresholds once, and stop at phase boundaries so delayed callbacks cannot skip the next announcement. The opening sound still finishes before timing the round. Test audio in the volume panel uses the current settings without changing the combo queue or counts.

Extra time for long combos is an optional workout setting. Save and share `adaptivePace` with the workout, defaulting to off for older saves. After speech finishes, add half a second per move beyond two, capped at two seconds. Preserve the timing of Endless, focused drills, freestyle and punch-out intervals.

The completion recap uses timed seconds and called moves. Workout history shows seven local calendar days. Tapping a day filters the list, and clearing the full history stays unavailable in that filtered view. Background dimming is a device preference within `settings.background` and applies to the scene and preview only.

### Version 2.0

Big clock is the default layout. Settings → Display includes the main page layout, clock font and size controls. During work, Big clock uses a linear progress indicator. The Show timer progress bar switch in Display controls the bar and its attached effects. It defaults to on and is stored on this device. Circle keeps its progress ring throughout the workout and shrinks to leave room for callouts during work. Both indicators interpolate against the phase deadline. They hold their exact position on pause, resume from it after the count-in, and reset when the next phase starts. Keep the adjacent controls in place when changing phases. Desktop full screen hides the setup panel until exit.

The Google button stays in its original HTML container so the iframe is never detached by panel initialization. Firebase modules load asynchronously inside `initCloud`. Local training must also launch if the SDK requests fail. Do not cache account requests in the service worker.

The `cornerwork-1.0` Git tag identifies the exact pre-redesign build (`39dab78`). The comparison page under `dist/v1/` has its own HTML, styles and JavaScript. Its base URL points at the parent so icons, fonts, voice assets, manifests and the service worker remain shared. Keep these shared files compatible while the comparison is available. The two versions use the same local storage and account data. Use separate browser profiles for isolated tests. See the README for rollback.

### Script responsibilities

`app.js` owns the core application state and publishes `window.CornerworkApp`. It also dispatches `cornerwork-ready` after initialization.

`bootstrap.js` installs behavior that must exist early, including the mobile zoom lock, then loads `enhancements.js`.

`enhancements.js` consumes `window.CornerworkApp`. It initializes immediately when the API is available or waits for `cornerwork-ready`.

`icon-themes.js` owns app icon paths, automatic folder-name labels, and gallery markup. The Pages workflow generates `assets/icons/catalog.json` and each alternate manifest by scanning the folders inside `assets/icons`. See `dist/assets/icons/README.md` when adding artwork. No page or application code should be edited for a new icon.

Keep this boundary stable until a deliberate module migration is planned and tested. Do not casually duplicate core state inside the enhancement layer.

### Persistent storage

| Key                                   | Purpose                                                       |
| ------------------------------------- | ------------------------------------------------------------- |
| `cornerwork-settings`                 | Workout, display, audio, accessibility, and shortcut settings |
| `cornerwork-presets`                  | Locally saved workout presets                                 |
| `cornerwork-custom-combos`            | User-created combinations                                     |
| `cornerwork-history`                  | Completed workout records                                     |
| `cornerwork-history-cleared-at`       | Synced history clear timestamp                                |
| `cornerwork-program-progress`         | Completed program sessions                                    |
| `cornerwork-studio-programs`          | User-created Program Studio definitions                       |
| `cornerwork-studio-program-deletions` | Cross-device Studio deletion timestamps                       |
| `cornerwork-program-variations`       | Last-started repeatable seed for each program session         |
| `cornerwork-preset-deletions`         | Cross-device saved-workout deletion timestamps                |
| `cornerwork-user-data-meta`           | Per-section timestamps for conflict-safe account syncing      |
| `cornerwork-setup-mode`               | Current custom, Studio, quick, program, or preset selection   |
| `cornerwork-active-selection`         | Selected preset description                                   |
| `cornerwork-custom-workout`           | Last custom setup before loading a preset                     |
| `cornerwork-workout-fold-state`       | Last open Workout panel groups                                |
| `cornerwork-last-complete`            | Local setup for the last repeatable History entry             |

Session storage is used for pending shared workouts, active program sessions, service-worker update coordination and the current tab’s `cornerwork-interrupted-v1` recovery point. Restore the phase, timer fraction, training log, combo state and focus plan only on explicit resume. Discard, reset, completion and disabling recovery clear that recovery point. Recovery and replay data stay out of Firebase history records.

## Automated checks

Pull requests into `main` and every Pages build run `npm test`. The checks cover timing and accounting, both bundled voice packs, playback and fallback, and the browser flows in `.github/tests/`. Browser tests use a temporary local server, a fresh profile per test and a simulated clock. They block external requests, including Firebase. The deployment job publishes the tested artifact only after all checks pass on `main`.

To run the same checks locally, use Node 24, Python 3 and Chrome. Run `npm ci --ignore-scripts --omit=optional` for the test dependencies, then `npm test`. Set `CHROME_BIN` to a Chromium executable to use it in place of Chrome. The server uses loopback port 4173. Use the separate voice generation setup when rebuilding voice packs.

## Change workflow

Before changing code:

1. Read this guide and `AGENTS.md`.
2. Identify which behavioral invariants are affected.
3. Check the current mobile and desktop behavior before assuming it is broken.
4. Make the smallest coherent change.

Before publishing:

1. Run `npx --yes prettier@3.6.2 --check .`.
2. Run `node .github/scripts/generate-icon-catalog.mjs` after adding or changing app icon folders.
3. Run `node --check dist/assets/js/app.js`.
4. Run `node --check dist/assets/js/bootstrap.js`.
5. Run `node --check dist/assets/js/enhancements.js`.
6. Run `node --check dist/assets/js/icon-themes.js`.
7. Run `node --check dist/sw.js`.
8. Run `node --check .github/scripts/generate-icon-catalog.mjs`.
9. Run `git diff --check`.
10. Verify every local asset referenced by HTML, CSS, the manifest, and the service worker exists.
11. Test setup, start, pause, resume, previous, next, reset, and workout completion.
12. Test the affected flow at desktop width and iPhone-sized width.
13. When page scripts or styles change, update their query-string versions in `index.html`, update the enhancement version in `bootstrap.js`, and increment the cache name in `sw.js`.
14. After pushing, confirm the GitHub Pages workflow succeeds and the deployed app serves the new cache version.

## Decision test for new ideas

Before adding a feature, ask:

- Does it improve workout setup, coaching, execution, review, or continuity?
- Can it be understood without adding clutter to the primary workout screen?
- Does it work without an account whenever practical?
- Will it remain reliable on mobile Safari and as an installed PWA?
- Is its training behavior practical and explainable?
- Can it be added without weakening timer, audio, persistence, or offline behavior?

If most answers are no, the feature is outside Cornerwork's current lane.
