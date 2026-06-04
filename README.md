<h1 align="center">📧 Email Marketing Platform</h1>
<p align="center">
  A full stack email marketing platform to manage campaigns, leads, and automated email sending.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Laravel-FF2D20?style=flat&logo=laravel&logoColor=white"/>
  <img src="https://img.shields.io/badge/React-20232A?style=flat&logo=react"/>
  <img src="https://img.shields.io/badge/TailwindCSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white"/>
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=flat&logo=mysql&logoColor=white"/>
</p>

---

## 📌 Overview

A powerful email marketing platform that allows businesses to manage their email campaigns from start to finish — from lead management to automated sending.

---

## ✨ Features

- 📋 **Lead Management** — Add, organize, and manage contact lists
- 📨 **Campaign Management** — Create and manage email campaigns with full CRUD
- 📝 **Email Templates** — Build reusable templates with custom body and subjects
- 📬 **Email Accounts** — Manage multiple sender email accounts
- ⏰ **Scheduling** — Schedule campaigns to send automatically at a set time
- 🤖 **Automated Sending** — Emails sent automatically based on schedule
- 🔐 **Authentication** — Secure login, registration, and profile management
- 👑 **Admin Panel** — Admin can manage and oversee all users and their data

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TailwindCSS |
| Backend | Laravel (REST API) |
| Database | MySQL |
| Auth | Laravel Sanctum |

---

## 🚀 Getting Started

### Prerequisites
- PHP >= 8.1
- Composer
- Node.js >= 18
- MySQL

### Backend Setup (api/)

```bash
cd api
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

### Frontend Setup (my-app/)

```bash
cd my-app
npm install
npm start
```

---

## 📁 Project Structure

```
├── api/          # Laravel REST API
└── my-app/       # React Frontend
```

---

## 👨‍💻 Author

**Mohamed Berhaila**
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat&logo=linkedin&logoColor=white)](https://linkedin.com/in/mohamed-berhaila)
[![Portfolio](https://img.shields.io/badge/Portfolio-000000?style=flat&logo=vercel&logoColor=white)](https://berhaila.com)