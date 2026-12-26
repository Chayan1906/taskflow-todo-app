# TaskFlow — Smart To-Do Workspace

![TaskFlow Logo](assets/logo.svg)

A clean, modern, responsive **To-Do List web application** built with pure **HTML5, CSS3, and Vanilla JavaScript**. TaskFlow helps you organize daily tasks, prioritize what matters most, monitor completion progress, and keep your data automatically saved in the browser's `LocalStorage` — no backend, account, or internet connection required.

---

## Features

### Task Management
- **Create, Edit & Delete Tasks** using a single, accessible, reusable modal.
- **Task Details:** Title (required with inline validation & character counter), optional description, category, priority (`Low`, `Medium`, `High`), and due date with quick presets (`Today`, `Tomorrow`, `+7 days`, `Clear`).
- **Completion Toggle:** Mark tasks as completed or reopen them anytime with smooth visual feedback.
- **Safety First:** Confirmation dialog before deleting a task or clearing completed tasks, plus a quick **Undo** option on single-task deletion toasts.
- **Duplicate Protection:** Guards against accidental duplicate submissions from rapid double-clicks.

### Filtering, Search & Sorting
- **View Filters:** `All Tasks`, `Today`, `Upcoming`, `Pending`, and `Completed` with live badge counters.
- **Category Filters:** `Personal`, `Work`, `Study`, `Shopping`, and `Other` with color-coded indicators and counts.
- **Priority Filters:** Quick segmented filter for `All`, `High`, `Medium`, and `Low`.
- **Instant Search:** Real-time filtering by task title or description with one-click clear.
- **Removable Filter Chips:** See and clear active filters at a glance.
- **Sorting Options:** Smart Default (overdue → priority → due date), Due Date (earliest/latest), Priority (high/low), Recently Added, and Title (A–Z).

### Dashboard & Productivity Experience
- **KPI Summary Cards:** Total Tasks, Completed, Pending, and Overdue (highlighted clearly when > 0).
- **Completion Rate Indicator:** Animated circular SVG progress ring, linear progress bar, and percentage readout.
- **Light & Dark Mode:** Thoughtfully tuned color palettes with a theme toggle switch saved automatically in `LocalStorage`.
- **Dynamic Greeting & Date:** Displays a time-aware welcome message and today's full formatted date.
- **Friendly Empty States:** Helpful messaging when no tasks exist or filters return zero matches, plus a quick *Load Sample Tasks* option.
- **Keyboard Shortcuts:** Press `N` to create a task, `/` to focus search, and `Esc` to close modals or the mobile drawer.
- **Safe Data Persistence:** Automatically saves tasks, theme, and sort preference in `LocalStorage`, gracefully recovering from empty or corrupted data.
- **Responsive Design:** Adapts smoothly across desktop, tablet, and mobile devices with a slide-over sidebar drawer and quick filter strip.

---

## Technologies Used

- **HTML5** — Semantic markup and accessible ARIA attributes
- **CSS3** — Custom properties (design tokens), Flexbox/Grid layouts, responsive media queries, Light & Dark themes, subtle animations
- **Vanilla JavaScript (ES6+)** — Modular IIFE architecture, safe DOM construction (`textContent` / `createElement`), timezone-safe local date utilities
- **Browser LocalStorage API** — Zero-backend client-side persistence

---

## Screenshots

| Light Mode (Desktop) | Dark Mode (Desktop) |
| :---: | :---: |
| ![TaskFlow Light Mode](screenshots/desktop-light.png) | ![TaskFlow Dark Mode](screenshots/desktop-dark.png) |

| Task Creation / Edit Modal | Mobile Responsive View |
| :---: | :---: |
| ![TaskFlow Task Modal](screenshots/task-modal.png) | ![TaskFlow Mobile View](screenshots/mobile-view.png) |

| Empty State |
| :---: |
| ![TaskFlow Empty State](screenshots/empty-state.png) |

---

## Installation Instructions

1. **Clone this repository:**
   ```bash
   git clone https://github.com/YOUR-USERNAME/taskflow-todo-app.git
   ```
2. **Navigate into the project folder:**
   ```bash
   cd taskflow-todo-app
   ```

*(Alternatively, click **Code → Download ZIP** on GitHub and extract the archive.)*

---

## How to Run the Application

No build step, server, or dependencies are needed!

1. Open the `taskflow-todo-app` folder.
2. Double-click **`index.html`** to launch TaskFlow directly in your default web browser.

---

## Project Folder Structure

```text
taskflow-todo-app/
├── index.html          # Main semantic HTML layout & modals
├── css/
│   └── style.css       # Design system, light/dark themes & responsive styles
├── js/
│   └── script.js       # Modular application logic & LocalStorage persistence
├── assets/
│   └── logo.svg        # Custom TaskFlow brand logo & favicon
├── screenshots/
│   ├── desktop-light.png
│   ├── desktop-dark.png
│   ├── task-modal.png
│   ├── empty-state.png
│   └── mobile-view.png
├── README.md           # Project documentation
├── LICENSE             # MIT License
└── .gitignore          # Git ignore rules
```

---

## Future Improvements

- Custom user-created categories with selectable colors
- Subtasks / checklists inside individual tasks
- Recurring daily, weekly, or monthly tasks
- Drag-and-drop task reordering
- Export / import tasks as JSON or CSV backup files
- Optional browser notifications for upcoming due dates

---

## Author

- **GitHub:** [@YOUR-USERNAME](https://github.com/YOUR-USERNAME)

*(Replace `YOUR-USERNAME` with your actual GitHub username.)*

---

## License

This project is licensed under the [MIT License](LICENSE).
