# @wonder-design/icons-svelte

## 2.0.0

### Major Changes

- 5e47db8: Remove `preview`: its drawing is now `app-window`, replacing the previous `app-window` drawing. Rename `preview-select` to `app-window-cursor`. Import `AppWindow` instead of `Preview` and `AppWindowCursor` instead of `PreviewSelect`.

### Minor Changes

- b9bc0a2: Add `absolute-freeform` for an absolutely positioned freeform frame at 16, 20 and 24px.
- 747f33d: Add `app-window`, `app-window-play`, `app-window-dots` and `app-window-pause`, for an app preview that is idle, live, starting or stopped, and `keyboard-cursor`, for passing mouse and keyboard input through to it.
- a3eca4d: Add `app-window-terminal` for the preview’s waiting state and redraw `app-window`, `app-window-cursor`, `app-window-dots`, `app-window-pause` and `app-window-play` at 16, 20 and 24px.
- 86c6767: Add `undo`, `redo`, `cut`, `bold`, `italic`, `mask`, `square-slash` (remove fill) and `swap-fill-and-stroke` at 16, 20 and 24px.
- bbf0786: Add `grid-layout` and `absolute-grid-layout`, for a frame laid out as a grid and an absolutely positioned one.
- 86c6767: Add `resize-to-fit` and `image-reset` at 16, 20 and 24px.
- 86c6767: Add `deselect`, `select-inverse`, `select-parent` and `select-similar` at 16, 20 and 24px.
