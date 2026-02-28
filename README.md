# JSON Book Translator Pro

A modern, professional, and completely offline web application designed for translating structured JSON books. This tool ensures 100% privacy by processing all data locally in your browser.

## 🚀 Key Features

- **100% Offline & Private:** No data ever leaves your browser. Your book content is processed entirely on your local machine.
- **Smart Text Chunking:** Automatically splits long sections (Foreword, Preface, Acknowledgements, and Chapters) into manageable chunks of maximum 4950 characters without breaking words or sentences.
- **Persistent Progress:** Automatically saves your translations to `localStorage`, allowing you to resume exactly where you left off even after a page reload.
- **Professional Workspace:** Features a clean, side-by-side translation interface with character counters and easy "Copy Original" functionality.
- **Structured Export:** Generates a perfectly formatted `translated_book.json` that maintains your original metadata (title, author, genre, themes) while updating the content with your translations.

## 🛠️ Tech Stack

- **Frontend:** React, TypeScript, Vite
- **Styling:** Tailwind CSS, Shadcn UI
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **State Management:** React Hooks & LocalStorage

## 📖 How to Use

1. **Upload:** Select your `.json` book file. It should follow the standard structure with `new_title`, `new_author`, and a `chapters` array.
2. **Translate:** Work through the book chunk by chunk. The app will guide you through the Foreword, Preface, and each Chapter.
3. **Save:** Your progress is saved automatically. You'll see a warning if you try to leave before exporting your work.
4. **Export:** Once finished, click **"Generate Translated JSON"** to download your translated book.

## 💻 Development

### Setup
```bash
npm install
```

### Run Locally
```bash
npm run dev
```

### Build
```bash
npm run build
```

---
Built with ❤️ for professional translators.
