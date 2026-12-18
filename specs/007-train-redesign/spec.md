# 007 Train redesign

Client brief: make Train look like the prototype "DropASize-Train-Workout-Library.html", but better. Nothing that exists today may be lost.

## Decisions (owner approved "do what you think is best")
1. Direction: calm and visual (Lifesum-like), with the week timeline kept inside the plan card.
2. Every exercise gets a muscle group and a kit type, tagged automatically from its name and pattern. No new data is stored.
3. "Smart train" becomes a "Short on time / low energy" tweak on today's card. It uses the existing plan engine (part 2).
4. Muscle view: sets-per-muscle bars, no body figure (part 2).
5. Water and Food come off "Your formula" on Train; they stay on Today. Strength, LISS and Steps stay.
6. Our own exercise pictures (bundled webp) are used for tiles and the hero.
7. Two parts. Part 1: Train home, workout library, exercise library. Part 2: builder photo picker, logging polish, progress charts, quick tweak.
8. The weekly ring uses the plan's days per week.

## Direction (Mobbin, iOS references)
Nike Training Club, Future, Centr and Fitbit for the visual hero and browse tiles; Hevy for the exercise list with muscle filters and history per exercise; WHOOP and Bevel for the week ring.

## User scenarios
- US1: A member opens Train and sees today's session with a picture, a week ring, and one tap to Workouts, Exercises, Create and History.
- US2: A member browses every exercise, filters by muscle and kit, searches, and opens one to see the demo, cue, last time and best.
- US3: A member filters workouts by Home, Gym, 15 min or less, Low impact, Menopause or Chair.
- US4: A member taps Create and lands straight in the existing builder, and can pick moves with pictures from the library.
- US5: A member short on time or tired taps a tweak on today's card and gets a shorter or easier session.
- US6: A member opens History, Progress and sees minutes per week and sets per muscle.

## Acceptance scenarios
- Given the Train tab, when it loads, then the hero shows the first move's picture, a ring with done/total for the week, and four quick actions.
- Given Exercises, when "Glutes" is picked, then only Glutes exercises show and the count updates; "Clear filters" resets it.
- Given an exercise with past logs, when it is opened, then Last time and Best come from the existing training log.
- Given a coach custom workout, when Exercises opens, then the coach's moves are in the list.

## Success criteria
- SC-1: Every exercise in the workouts, extra names, pattern library and coach plan appears exactly once in the library (test).
- SC-2: No console errors on the edited screens at 360px Android and 390px iPhone.
- SC-3: All existing tests still pass (except recipe-library, which already fails because a local data file is missing).

## Requirements
- FR-1: The muscle groups are Legs, Glutes, Chest, Back, Shoulders, Arms, Core, Cardio, Mobility, with Full body as the fallback.
- FR-2: The kit types are No kit, Dumbbells, Kettlebell, Band, Bench, Gym, Chair.
- FR-3: Nothing is removed. The builder, guided player, quick log, training log and PBs, class log, reminders, setup and formula all stay reachable.
- FR-4: There are no data or backend changes, so this is backward compatible for Android and iPhone.
- FR-5: Time-based activities keep logging time (existing quick log unchanged).
- FR-6: Delivered as patches tools/redesign/103-train-home.js and 104-train-part2.js. Earlier patches are not edited.
- FR-7: Short on time / Low energy only on strength days of the member plan (not LISS, rest or coach custom days); never longer than the normal session; saves to the log like the normal session.
- FR-8: Progress shows minutes per week (last 8 weeks) and sets per muscle (last 7 days) from the existing workout-sessions data.
