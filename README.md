# 🌿 SpiceBloom – Indian Restaurant Website

A full-stack restaurant website with a customer-facing frontend and an admin dashboard.

---

## 📁 Project Structure

```
spicebloom/
├── server.js          ← Express backend + REST API
├── package.json
├── data/
│   └── db.json        ← JSON file database (reservations, messages, menu)
└── public/
    ├── index.html     ← Main restaurant website
    ├── admin.html     ← Admin panel
    ├── css/
    │   ├── style.css
    │   └── admin.css
    └── js/
        ├── main.js
        └── admin.js
```

---

## 🚀 Setup & Run

### 1. Install Node.js
Download from https://nodejs.org (v16 or higher)

### 2. Install dependencies
```bash
cd spicebloom
npm install
```

### 3. Start the server
```bash
npm start
```

### 4. Open in browser
- **Website:** http://localhost:3000
- **Admin Panel:** http://localhost:3000/admin

---

## 🔐 Admin Credentials
**Password:** `spicebloom2024`

---

## ✨ Features

### Customer Website
- **Home** – Hero section with restaurant highlights
- **Menu** – Dynamic menu with category filters (loaded from backend)
- **About** – Story, values, and features
- **Gallery** – Visual showcase grid
- **Reservations** – Booking form (saved to database)
- **Contact** – Contact form + address info

### Admin Panel
- **Dashboard** – Stats overview (reservations, pending, messages)
- **Reservations** – View, confirm, cancel, delete bookings
- **Menu Manager** – Add, edit, delete menu items
- **Messages** – Read and manage contact messages

---

## 🛠 Tech Stack
- **Frontend:** Vanilla HTML, CSS, JavaScript
- **Backend:** Node.js + Express
- **Database:** JSON file (data/db.json) – no SQL setup needed
- **Fonts:** Google Fonts (Playfair Display, DM Sans)
