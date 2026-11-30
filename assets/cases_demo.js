// Public case manifest. Only reader-facing fields live here; the internal
// evidence list (checkpoints, source paths, hashes) is kept outside the site.
(function () {
  // Pixel rectangles inside the pre-rendered comparison videos.
  var PANEL = { // 1920x1080 side-by-side layout
    drivor: [78, 262, 866, 628],
    loopdrive: [978, 262, 866, 628]
  };
  var ROLLOUT = { // 1600x740 full-rollout layout
    drivor: [38, 128, 742, 566],
    loopdrive: [822, 128, 742, 566]
  };
  var FIVE = "media/hugsim/five_examples.mp4";
  var PLAYBACK_NOTE = "4 Hz simulation, frames interpolated for playback.";

  window.LOOPDRIVE_BENCHMARKS = [
    {
      id: "navsim-v1",
      label: "NAVSIM-v1",
      split: "navtest",
      blurb: "Real driving logs, scored offline with PDMS. Each 0.5 s step is evaluated as its own scenario.",
      emptyNote: null
    },
    {
      id: "navsim-v2",
      label: "NAVSIM-v2",
      split: "navhard-two-stage",
      blurb: "Pseudo-simulation: Stage 2 re-renders the scene around perturbed ego states with Gaussian splatting.",
      emptyNote: null
    },
    {
      id: "hugsim",
      label: "HUGSIM",
      split: "345 pre-challenge scenarios, zero-shot",
      blurb: "Photorealistic closed loop: the planner drives, the simulator renders what it would see next.",
      emptyNote: null
    }
  ];

  window.LOOPDRIVE_CASES = [
    {
      id: "lead-car-braking",
      short: "DrivoR rear-ends it; LoopDrive brakes",
      benchmark: "hugsim",
      group: "demo",
      title: "Lead car slowing down",
      lookFor: "A red sedan ahead slows. DrivoR closes the gap and rear-ends it; LoopDrive brakes and keeps its distance.",
      dataset: "nuScenes", difficulty: "Hard", scenario: "0661-hard-00",
      poster: "media/posters/hugsim_lead_brake.jpg",
      wide: true, layout: "pair", crop: PANEL,
      clip: { src: FIVE, start: 6, end: 12, simStart: 1.25, rate: 1 },
      full: { src: "media/hugsim/full_nuscenes_0661_hard_00.mp4", start: 0, end: 29.5, simStart: 0, rate: 1, crop: ROLLOUT,
        events: [{ t: 4.5, side: "drivor", label: "DrivoR rear-ends the red sedan at 4.5 s" }] },
      events: [
        { t: 3.25, side: "drivor", label: "DrivoR rear-ends the red sedan (4.5 s simulation time)" }
      ],
      outcome: {
        drivor: { rc: 35.6, hd: 8.0, contact: "Yes (lead vehicle)" },
        loopdrive: { rc: 100, hd: 52.7, contact: "None" }
      },
      note: PLAYBACK_NOTE
    },
    {
      id: "dark-sedan",
      short: "DrivoR hits it; LoopDrive leaves room",
      benchmark: "hugsim",
      group: "demo",
      title: "Passing a dark sedan",
      lookFor: "A dark sedan sits close to the ego path. DrivoR makes contact with it; LoopDrive leaves room and continues.",
      dataset: "Waymo", difficulty: "Medium", scenario: "102751446607-medium-00",
      poster: "media/posters/hugsim_dark_sedan.jpg",
      wide: true, layout: "pair", crop: PANEL,
      clip: { src: FIVE, start: 24, end: 30, simStart: 2.25, rate: 1.15 },
      events: [
        { t: 4.57, side: "drivor", label: "DrivoR contacts the dark sedan (7.5 s simulation time)" }
      ],
      outcome: {
        drivor: { rc: 30.7, hd: 21.2, contact: "Yes (vehicle)" },
        loopdrive: { rc: 100, hd: 99.1, contact: "None" }
      },
      note: PLAYBACK_NOTE + " 1.15× speed."
    }
  ];
})();
