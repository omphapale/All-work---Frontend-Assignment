# Workspace Production Dashboard

A responsive, user-friendly dashboard designed to help teams manage work items, monitor project progress, track priorities, and view team workloads from a centralized interface.

## Overview

The Workspace Production Dashboard provides a structured view of ongoing work and essential project information. It focuses on clear information hierarchy, easy navigation, and responsive design to make project monitoring simpler across different devices.

## Features

- **Dashboard Overview:** Displays key work statistics and project information.
- **Items Requiring Attention:** Highlights work items that need attention.
- **Priority Tracking:** Organizes important and upcoming tasks.
- **Team Workload:** Provides an overview of team members and their workloads.
- **Work Items Table:** Displays work items in an organized tabular layout.
- **Filtering:** Provides controls to filter and find relevant work items.
- **Responsive Design:** Adapts the interface to desktop, tablet, and mobile screens.
- **Dark Theme:** Supports a dark appearance.
- **Accessibility:** Includes keyboard-focus indicators and reduced-motion support.

## Tech Stack

- **HTML5** – Application structure.
- **CSS3** – Styling, responsive layouts, and themes.
- **JavaScript** – Dashboard functionality and data handling.
- **JSON** – Structured storage of work items, people, and client information.

## Project Structure

```text
frontend Assignment/
│
├── index.html
├── styles.css
├── app.js
├── docs
├── data/
│   ├── work-items.json
│   └── people-and-clients.json
│
└── README.md
```

## Getting Started

### Prerequisites
- A code editor such as Visual Studio Code.
- A modern web browser.

### Installation and Setup

**1. Clone the repository**

```bash
git clone <your-repository-url>
```

**2. Navigate to the project directory**

```bash
cd frontend Assignment
```

**3. Start the local development server**

```bash
npx serve .
```

**4. Open the application**

Visit the local URL displayed in your terminal. For example:

```text
http://localhost:3000
```

The port may differ depending on your local environment.

## Data Files

The application uses JSON files to organize its data:

| File | Purpose |
|---|---|
| `work-items.json` | Stores work-item information. |
| `people-and-clients.json` | Stores team member and client information. |

Keeping these records separate makes the data easier to maintain and update.

## Responsive Design

The dashboard is designed to provide a consistent experience across:

- Desktop computers
- Laptops
- Tablets
- Mobile devices

Responsive CSS breakpoints adjust the layout, navigation, cards, and data sections according to screen size.

## Author

**Omkar Phapale**
