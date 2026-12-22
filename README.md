<p align="center">
  <img src="dist/assets/icons/Header-icon.png" alt="Cornerwork" width="420" />
</p>

<p align="center">
  A glove-friendly boxing combo coach and configurable workout timer for heavy bag work, shadowboxing, kickboxing, pad work, and general striking practice.
</p>

<p align="center">
  <a href="https://cornerwork.ca/"><strong>Open Cornerwork</strong></a>
  ·
  <a href="https://github.com/Aiirik/cornerwork/issues">Report a problem</a>
</p>

## About Cornerwork

Cornerwork combines a flexible round timer with spoken, randomized combination coaching. It is designed to remain readable from a distance, easy to control while wearing gloves, and quick to start without requiring an account.

Workouts can be as simple as a few timed rounds or as detailed as a complete training plan with technique filters, round focuses, structured blocks, coaching cues, custom sounds, and saved progress. Cornerwork works in a desktop browser, on mobile, and as an installable Progressive Web App.

## Version 2.2 and rollback

Open [version 1.0](https://cornerwork.ca/v1/) for comparison, or use **Settings → View v1**. Both versions share browser storage on the same origin and the same optional Google account. Changes to workouts, history and settings can affect both versions. Finish the active session before switching. To keep a separate data copy, use **Settings → Backup / export**.

The tag [cornerwork-1.0](https://github.com/Aiirik/cornerwork/tree/cornerwork-1.0) preserves the exact live revision `39dab78`. To restore it at the root without rewriting Git history, start from a clean, up-to-date main branch, create a rollback branch, run `git restore --source=cornerwork-1.0 --staged --worktree -- dist/`, review the staged diff, and commit it. Merging that change to main redeploys the old site via Pages. This rolls back code only. Relaunch an installed app online to pick up the previous service worker.

## Ways to train

| Workout type       | What it does                                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Custom**         | Build a workout from scratch by choosing the timing, skill level, techniques, combinations, round focuses, and coaching behavior.                                                     |
| **Quick Start**    | Choose time, goal and equipment for an editable workout. Advanced options cover skill, focus, round style, techniques and guidance.                                                   |
| **Presets**        | Start from a ready-made general workout configuration, then adjust it using the normal Cornerwork controls.                                                                           |
| **Programs**       | Follow purpose-built sessions for focus drills, heavy bag work, shadowboxing, foundations, intervals, and fight-style training.                                                       |
| **Program Studio** | Create a locked multi-round plan with shared timing and a specific focus for each round. Studio programs can be saved, replayed, shared, and synced.                                  |
| **Endless**        | Keep clearing progressively harder levels with no final round. Round length, rest, callout pace, skill, and combination length increase gradually while points track the work called. |

For a guided introduction, choose **Workout → Quick Start → First boxing workout**. You need a little clear space and no equipment. A two-minute warmup leads into three two-minute rounds with two one-minute breaks. Follow the punch names and numbers together as you learn the jab, cross and lead hook. Your usual callout format returns for other workouts.

Quick Start totals include the warmup, rounds and rests. Pauses, round introductions and opening bells sit outside the timed minutes.

Built-in Programs show their session structure before loading. Completed sessions are tracked individually, and repeatable programs can create a fresh valid variation or replay the exact last-started sequence.

## Workout setup

Cornerwork lets you shape both the timer and the coaching:

- Set the number of rounds, warm-up, round length, rest, and combination frequency.
- Choose **Bag**, **Shadowboxing**, or **General** training.
- Select **Basic**, **Intermediate**, or **Advanced** skill.
- Include or exclude punches, body shots, defense, footwork, kicks, knees, and elbows.
- Adjust combination complexity, repeats, between-combo movement, and unique-round behavior.
- Open **Allowed combos → Customize** to search 350 built-in combinations by number or move name. Select and clear affect only matching results. Your own combos appear first.
- Enable **Kicks** for kickboxing. Select **Advanced** skill, **High** complexity and all technique types to browse the full library. The default Basic punch setup has 38 choices.
- Add round focuses and optional 30 or 60-second structured blocks.
- Choose orthodox or southpaw terminology.
- Use number callouts or full technique names.

The combination generator respects the selected skill, complexity, techniques, stance, training mode, allowed-combo list, and active round focus. It avoids immediate duplicates when alternatives are available and keeps Unique Rounds varied until the compatible pool is exhausted.

## Coaching and workout audio

Cornerwork is built to reduce how often you need to look at the screen.

- Spoken combinations with separate speed controls for numbers and words
- **Workout → Timing → Coaching** shows **ON** or **OFF** for coach reminders. The voice toggle controls whether you hear the coach.
- Optional coaching reminders and guided beginner cues
- Recovery instructions during rest periods
- Adjustable callout frequency
- Optional **Workout → Edit coaching → Extra time for long combos** adds half a second for each move after the second, up to two extra seconds.
- Configurable round-start, final-warning, and round-end sounds
- Independent sound selection, volume, pitch, hit count, spacing, and decay controls
- A shared workout volume control that can be adjusted without leaving the timer
- Before starting, tap the speaker marked **Test** beside Start workout or open the volume control and tap **Test audio** to hear the opening bell, a sample combo and the warning with your current settings.

Combinations remain hidden until the round begins. The timer waits for the opening announcement and start sound, then begins the normal callout cadence.

## During a workout

The main workout view prioritizes the current phase, countdown, combination, and controls.

- Warmup, rest and total time on the ready screen, followed by live counts during training
- A yellow **Rest** countdown with the next round's duration and planned focus
- An amber warning frame below the header, inset on phones to keep the corners visible
- Big clock and Circle move up to make room for callouts and settle back during rest. This follows your device’s Reduce Motion setting.
- Remaining workout time, combo count, and move count
- Round or level timeline with completed phases clearly marked
- Pause, resume, previous phase, and next phase controls
- During rest, choose **Slower**, **Keep pace** or **Faster**. Slower adds a second between combos and Faster removes one. The adjustment carries through this session only. Fixed drills, freestyle and Endless keep their own timing.
- Pause and choose **Finish early → Finish & save** to keep a partial session. Holding Resume restarts the workout and discards the current run.
- Tap **Gloves** beside Start workout or turn on **Settings → Display → Glove mode** to tap the clock to pause or resume. Pause first to use the previous or next phase buttons.
- Wake Lock support to help keep compatible screens awake
- Big clock by default, with Circle, Compact and Landscape available under **Settings → Display**. Phones offer Big clock and Circle upright and switch to Landscape when rotated.
- On desktop, click or drag the handle beside the workout panel to hide or show it. Under **Settings → Display → Workout panel on load**, choose **Always open**, **Remember last state** or **Always closed**. The panel opens on your first visit and remembers your choice in this browser by default.
- By default, the desktop panel closes when you start or resume and reopens when you pause, finish or reset. In **Settings → Display**, use **Close panel on start and resume** to turn this off or uncheck **Paused** or **Stopped** to choose when it reopens. Rest breaks leave the panel where it is.
- Adjustable clock font, clock size, and callout size
- **Settings → Display → Stats size** adjusts the timing preview and live counts from 70% to 130%. Small screens start at 85%. Choose 100% for the original size.
- Responsive desktop and mobile layouts that keep the clock and controls visible

Endless mode uses the same workout engine and audio controls while adding progressive levels, weighted points, focused levels, and Endless-specific coaching. It has no target score or finish line; pause and hold the main control when you are ready to end the run.

Arena is the default background. Open **Settings → Display → Background** to preview Arena, Gym, Sunset, Neon or Dojo. Choose **Colour** for seven swatches or a custom colour with six styles. Use **Dim background** to darken the scene while keeping the clock bright. Apply saves the choice on this device. High contrast keeps the training screen black.

## Training aids

Open **Settings → Training aids** to customize these options. Each starts enabled and is saved in this browser.

- Resume gives you three seconds to get into position. Choose a duration from 1 to 30 seconds or turn it off for instant resume. Tap the countdown to stay paused.
- Five soft tones count down the end of rest. Tap **+15s rest** to extend just that break. The duration menu offers 5 seconds to 2 minutes per tap.
- Changing phases while paused keeps the timer paused. With Glove mode on, previous and next shortcuts also wait for a pause.
- The paused Workout panel shows your place and the next focus. Adjust voice, combo spacing where available, or the current rest. On phones, tap **Workout** to open it.
- If you reload the same tab, choose **Resume workout** to continue from the interruption. Time away and the resume countdown do not count toward training.
- **History → Repeat last workout** starts the latest full workout recorded with this feature in this browser. Partial sessions keep the previous workout available to repeat.

## Saving, sharing, and progress

Cornerwork works without signing in. The browser stores your normal settings and locally created content on the device.

You can:

- Save workout presets with notes and favourites.
- Search, duplicate, load, or delete saved workouts.
- Share workouts using a link or QR code.
- Save and manage Program Studio plans.
- Review total time, round time, active days in the last week, streaks and completed program sessions. Older records only include total time.
- Only rounds that reach the bell count as complete. Replays add work time and each round counts once. A partial workout contributes to history when it contains at least one second of round time. Program credit requires finishing every round.
- Tap a bar in **Workout history** to see training time and sessions for that day. Tap it again or choose **Show all** to return.
- Export a Cornerwork backup and restore it in another browser.

Google sign-in is optional. When enabled, Cornerwork uses Firebase to sync saved workouts, workout history, custom combinations, the current Custom setup, Studio programs, repeatable variations, and built-in Program progress between signed-in devices. Display, audio, accessibility, icon, layout, shortcut, and panel-state preferences remain specific to each browser.

## Mobile app and offline use

Cornerwork is a Progressive Web App. On supported devices, it can be added to the Home Screen or installed from the browser for an app-like full-screen experience.

The interface is designed for mobile workouts:

- Large, glove-friendly primary controls
- A fixed workout viewport without normal page scrolling
- Responsive clock and callout sizing
- A mobile Workout drawer and scrollable Settings panel
- Volume controls that overlay the interface instead of shifting it
- Pinch zoom locked by default, with an accessibility option to enable it

After the required files have been cached, the core workout app can continue to load offline. Account syncing and other network-dependent features still require a connection.

## Privacy

Cornerwork does not require a camera, microphone, pose tracking, recording, advertising profile, or social account.

Most data stays in the browser. If Google sign-in is used, only the supported saved content and progress described above are synced through Firebase. Shared workout links contain the workout setup needed for another person to import it, so they should be treated like any other link you choose to share.

## Keyboard controls

| Action         | Default key |
| -------------- | ----------- |
| Start or pause | Space       |
| Next phase     | N           |
| Previous phase | R           |
| Mute voice     | M           |

Keyboard shortcuts can be changed in Settings. Their labels can also be hidden from the workout controls.

## Getting started

1. Open [cornerwork.ca](https://cornerwork.ca/).
2. Open **Workout** and choose Custom, Quick Start, Presets, Programs, Program Studio, or Endless.
3. Review the timing and coaching options.
4. Select the techniques and combinations you want included.
5. Press **Start round** or use the Space key.
6. Follow the timer, on-screen combination, and voice coach.

No account is required to begin.

## License

Cornerwork is open-source software available under the [MIT License](LICENSE).
