# 💰 Expense Tracker

A simple web application to track daily expenses, with full **CRUD** (Create, Read, Update, Delete) functionality.

## Features

| Operation | How it works |
|-----------|--------------|
| **Create** | Add an expense with title, amount, category and date (with form validation) |
| **Read**   | View all expenses sorted by date, with search and category filter |
| **Update** | Click **Edit** on any expense, change it, then **Save changes** |
| **Delete** | Click **Delete** to remove an expense |

Also includes:
- Summary cards: total spent, this month's total, number of entries
- Data saved in the browser's `localStorage` (stays after refresh)
- Responsive design for mobile and desktop

## Version

v1.1 – footer added, CSV export coming soon.

## Tech stack

- HTML5
- CSS3
- Vanilla JavaScript (no frameworks, no backend)

## How to run

1. Download or clone this repository:
   ```bash
   git clone https://github.com/ARFATHZABI00/expense-tracker.git
   ```
2. Open `index.html` in any web browser.

## Project structure

```
expense-tracker/
├── index.html      # Page layout: summary, form, expense list
├── style.css       # Styling and responsive layout
├── app.js          # CRUD logic and UI rendering
├── PROMPT.md       # Prompt used to generate the application
└── screenshots/    # Screenshots of the working app
```

## Screenshots

| Empty state | Expenses added (Create + Read) |
|---|---|
| ![Empty](screenshots/1-empty.png) | ![List](screenshots/2-create-list.png) |

| Editing an expense (Update) | After deleting (Delete) |
|---|---|
| ![Edit](screenshots/3-edit.png) | ![Delete](screenshots/4-after-delete.png) |

| Category filter | Mobile view |
|---|---|
| ![Filter](screenshots/5-filter.png) | ![Mobile](screenshots/6-mobile.png) |
