#DOWNLOAD AND EXPERIENCE THIS TODO
https://expo.dev/accounts/nura_8123/projects/todo-app/builds/16cbacae-8437-49a9-b0bc-6fd457efd061





# 📝 Ultimate Todo App - Android APK

A **super-powered** Todo List app with advanced features built with **Expo + React Native** and **SQLite** database.

## ✨ Features

### Core Features
- ✅ Add, complete, edit, and delete todos
- 💾 SQLite database (data persists even after closing the app)
- 🎨 Beautiful, modern Material Design UI
- 📱 Native Android experience
- 🚀 Zero server configuration needed

### Advanced Features
- 📁 **5 Color-Coded Categories**: Work, Personal, Shopping, Health, Other
- ⭐ **Priority Levels**: High (Red), Medium (Orange), Low (Green)
- 📅 **Due Dates**: Set deadlines for your tasks
- 📝 **Notes**: Add detailed descriptions to any todo
- 🔍 **Search**: Find todos instantly by text or notes
- 🏷️ **Filter by Category**: View todos by specific categories
- 📊 **Statistics Dashboard**: Track completion rate and progress
- 🌓 **Dark/Light Mode**: Toggle between themes with a switch
- ✏️ **Edit Todos**: Tap any todo to edit all details
- 🎯 **Visual Indicators**: Color-coded priorities and categories

## 🚀 Quick Start

### Prerequisites

- Node.js installed (v18 or higher)
- For Android APK: Expo Go app OR Android Studio

### Installation

1. **Install dependencies:**
```powershell
npm install
```

2. **Start the development server:**
```powershell
npm start
```

3. **Run on your phone:**
   - Install **Expo Go** app from Google Play Store
   - Scan the QR code that appears in terminal
   - App will open on your phone!

## 📱 Build APK for Android

### Option 1: EAS Build (Recommended - Easiest)

1. **Install EAS CLI:**
```powershell
npm install -g eas-cli
```

2. **Login to Expo:**
```powershell
eas login
```

3. **Configure build:**
```powershell
eas build:configure
```

4. **Build APK:**
```powershell
eas build -p android --profile preview
```

The APK will be available for download after build completes (~5-10 minutes).

### Option 2: Local Build

1. **Eject to bare workflow:**
```powershell
npx expo prebuild
```

2. **Build APK:**
```powershell
cd android
./gradlew assembleRelease
```

APK will be in: `android/app/build/outputs/apk/release/app-release.apk`

## 🎯 How to Use

1. **Add a todo:** Type in the input field and press the + button
2. **Complete a todo:** Tap on the todo item to toggle completion
3. **Delete a todo:** Tap the ✕ button on the right

## 📦 Project Structure

```
todo-app/
├── App.js              # Main application component
├── database.js         # SQLite database configuration & operations
├── package.json        # Dependencies
├── app.json           # Expo configuration
└── babel.config.js    # Babel configuration
```

## 🗄️ Database Schema

SQLite table: `todos`

| Column     | Type    | Description                    |
|------------|---------|--------------------------------|
| id         | INTEGER | Primary key (auto-increment)   |
| text       | TEXT    | Todo item text                 |
| completed  | INTEGER | 0 = not done, 1 = completed    |
| created_at | DATETIME| Timestamp of creation          |

## 💡 Tips

- **Development:** Use `npm start` and Expo Go for instant testing
- **No internet?** Use `npx expo start --offline`
- **Clear database:** Delete the app and reinstall

## 🛠️ Technologies

- **Expo SDK 51** - React Native framework
- **expo-sqlite** - SQLite database for React Native
- **React Native 0.74** - Mobile UI framework
- **React 18** - UI library

## 📝 Commands Cheat Sheet

```powershell
# Install dependencies
npm install

# Start development server
npm start

# Run on Android device/emulator
npm run android

# Build production APK (with EAS)
eas build -p android --profile preview

# Clear cache and restart
npx expo start -c
```

## 🎨 Customization

- **Change app name:** Edit `name` in `app.json`
- **Change colors:** Modify `styles` object in `App.js`
- **Add app icon:** Replace files in `assets/` folder

## 📄 License

Free to use for personal and commercial projects.

---

**Created with ❤️ using Expo + React Native + SQLite**
