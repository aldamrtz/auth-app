# Flutter Authentication App

This project is a simple mobile authentication application built using Flutter for the frontend and Node.js (Express) for the backend, with MySQL as the database.

## Clone Repository

To run this project locally, first clone the repository:

```bash
git clone https://github.com/aldamrtz/auth-app.git
cd auth-app
```

After cloning, follow the steps below to set up the backend, database, and frontend.

## 1. System Requirements

Please install the following before running the project.

### 1.1 Flutter

- Flutter version: **3.22+**
- Dart version: **3.4+**

  Check your version:

  ```bash
  flutter --version
  ```

### 1.2 Node.js

- Node.js version: **18+**

  Check your version:

  ```bash
  node -v
  npm -v
  ```

### 1.3 XAMPP (MySQL Server)

Used to run:

- Apache
- MySQL

Make sure MySQL is running before starting the backend server.

### 1.4 Android Emulator

This application was tested using:

- Device: Pixel 7
- API Level: 33
- Android Version: 13.0 (Tiramisu)
- Architecture: x86_64

## 2. Database Setup

### 2.1 Start XAMPP

Open XAMPP Control Panel and start:

- Apache
- MySQL

### 2.2 Create Database

#### Option A: Using CLI

```bash
CREATE DATABASE auth_app;
```

#### Option B: Using phpMyAdmin

1. Open your browser:

   ```
   http://localhost/phpmyadmin
   ```

2. Create a new database named:

   ```
   auth_app
   ```

### 2.3 Import Database

Use the provided SQL file:

```
backend/database/auth_app.sql
```

#### Option A: Using CLI

```bash
mysql -u root -p auth_app < backend/database/auth_app.sql
```

#### Option B: Using phpMyAdmin

1. Select database **auth_app**
2. Click **Import**
3. Upload file:

   ```
   backend/database/auth_app.sql
   ```

4. Click **Go**

   After successful import, the following tables will be created:
   - `users`
   - `password_resets`

## 3. Backend Setup

Open Git Bash and navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

If you encounter dependency issues, delete `node_modules` and `package-lock.json`, then run `npm install` again.

### 3.1 Configure Environment Variables

Inside the `backend` folder, create a file named:

```
.env
```

Copy the content from:

```
.env.example
```

Example configuration:

```
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=auth_app

JWT_SECRET=your_secret_key_here

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
```

Important:

- If port 5000 is already used, change `PORT` to another value.
- If you change the `PORT`, make sure to update the base URL in Flutter accordingly.
- Replace `JWT_SECRET` with a strong random string in production.
- Do NOT use your regular Gmail password for `EMAIL_PASS`.

### 3.2 Generate Gmail App Password

This is required to send OTP emails.

#### Step 1: Enable 2-Step Verification

1. Open: [https://myaccount.google.com](https://myaccount.google.com)
2. Go to **Security**
3. Enable **2-Step Verification**

App Password cannot be created unless 2-Step Verification is active.

#### Step 2: Open "App passwords"

1. Search "App passwords" in your Google Account
2. Open the page
3. Re-enter your password if requested

#### Step 3: Generate Password

1. Enter a name (example: Auth App)
2. Click **Generate**
3. Copy the 16-character password
4. Paste it into your `.env` file:

   ```
   EMAIL_PASS=your_generated_password
   ```

### 3.3 Run Backend Server

Inside the backend folder:

```bash
npm run dev
```

If successful, the terminal should display:

```
Connected to MySQL database
Server running on port 5000
```

Test in browser:

```
http://localhost:5000
```

Expected response:

```
{"message":"API is running..."}
```

Make sure backend and MySQL are running before starting the Flutter app.

## 4. Frontend Setup

Open a new terminal and navigate to:

```bash
cd frontend/auth_app
```

Install dependencies:

```bash
flutter pub get
```

If you previously ran `flutter clean`, make sure to run `flutter pub get` again.

### 4.1 Backend Connection Configuration

The frontend connects to backend using:

```
http://10.0.2.2:5000
```

Important:

- `10.0.2.2` is required to access `localhost` from Android Emulator.
- This only works for Android Emulator.
- If using a physical device, replace it with your local machine IP address.
- If you changed backend `PORT`, update the port here as well.

Make sure the Android Emulator is running before launching the app.

### 4.2 Run Flutter Application

```bash
flutter run
```

## 5. Application Flow

### Register

- User enters username, email, and password
- Password is hashed using bcrypt
- Email must be unique
- Data is stored in MySQL

### Login

- User enters email and password
- Backend verifies password using bcrypt comparison
- JWT token is generated
- User is redirected to Home page

### Forgot Password

- User enters registered email
- System generates 6-digit OTP
- OTP stored with 10-minute expiration
- OTP sent via Gmail using Nodemailer

### Verify OTP

- User inputs 6-digit code
- System validates OTP and expiration
- If valid, user proceeds to Reset Password

### Reset Password

- User enters new password
- Password hashed again using bcrypt
- Database updated
- User can login with new password

## 6. API Endpoints

Base URL:

```
http://localhost:5000/api/auth
```

Available endpoints:

- POST `/register`
- POST `/login`
- POST `/forgot-password`
- POST `/verify-otp`
- POST `/reset-password`
- GET `/profile` (requires JWT token)

If you change the backend port, update this Base URL accordingly.
