# FinTrack PH 📊

A personal finance tracker built for Filipinos. Track income, expenses, budgets, bank accounts, and investments all in one place.

## ✨ Features

- 📱 **Mobile-first design** — Works perfectly on iPhone, iPad, Android
- 💾 **Offline-first** — All data stored locally on your device
- 📊 **Dashboard** — Monthly overview with income/expense trends
- 💰 **Transactions** — Log daily income and expenses by category
- 💳 **Accounts** — Manage multiple bank accounts and e-wallets
- 🎯 **Budget Tracking** — Set monthly budgets and monitor spending
- 📈 **Investments** — Track stocks, bonds, UITF, crypto, real estate
- 📄 **PDF Reports** — Export monthly financial summaries
- 🔗 **Share Links** — Generate shareable finance summaries
- ☁️ **Cloud Ready** — Can integrate with Firebase/Supabase for backup

## 🚀 Deployment

### Option 1: Deploy on Vercel (Recommended)
1. Clone this repo
2. Push to GitHub
3. Connect to Vercel (free hosting)
4. Deploy in 1 click
5. Add to iPhone home screen

See **VERCEL_SETUP_GUIDE.md** for detailed steps.

### Option 2: Run Locally
```bash
npm install
npm run dev
# Open http://localhost:3000
```

## 📱 Add to Home Screen

After deploying:
1. Open the app in Safari on your iPhone
2. Tap Share button (bottom center)
3. Scroll down → "Add to Home Screen"
4. Name it "FinTrack"
5. Tap Add

**Now it works like a native app!**

## 💾 Data Storage

- **Default**: LocalStorage (stays on your phone, survives app close)
- **Cloud Backup** (optional): Firebase integration available
- **No login required** — Your data never leaves your device

## 🎯 Main Screens

### Dashboard
- Monthly KPIs (Income, Expenses, Net Cash Flow, Net Worth)
- 6-month income/expense trend chart
- Spending vs. budget tracking
- Account balances summary

### Transactions
- View all income and expenses for the month
- Add/edit/delete transactions
- Filter by category and date
- Quick notes for each transaction

### Budget
- Set monthly budget limits by category
- Visual progress bars showing spending status
- Color-coded warnings (green, yellow, red)
- All 11 expense categories pre-defined

### Accounts
- Manage bank accounts, cash, e-wallets
- Track balance changes
- Edit account names and balances
- Total cash and bank assets display

### Investments
- Log investment purchases (stocks, bonds, UITF, crypto, etc.)
- Track current market value
- Calculate unrealized gains/losses
- View portfolio percentage gains

## 📊 Categories

### Income
- Salary
- Freelance
- Business
- Investment Return
- Other Income

### Expenses
- Housing
- Food
- Transport
- Utilities
- Healthcare
- Education
- Entertainment
- Insurance
- Savings
- Investment
- Other

## 🛠 Tech Stack

- **Frontend**: React 18
- **Framework**: Next.js 14
- **Styling**: Inline CSS (no dependencies)
- **Storage**: Browser LocalStorage
- **Hosting**: Vercel (free tier)

## 📄 PDF Export

Click **"⬇ PDF Report"** on the Dashboard to:
1. Generate a formatted PDF with monthly summary
2. Print or save to Files
3. Share via email or messaging

## 🔗 Share Feature

Click **"🔗 Share"** to:
1. Generate shareable link with encoded monthly summary
2. Copy to clipboard
3. Share with accountant, spouse, or financial advisor
4. Link shows: Month, Income, Expenses, Net Cash Flow

## 🔒 Privacy & Security

- ✅ **All data stays on your device** — No server storage
- ✅ **No login required** — No data collection
- ✅ **No tracking** — No analytics or ads
- ✅ **Open source friendly** — Transparent code
- ✅ **You control your data** — Delete anytime

## 📝 How to Use

### Adding a Transaction
1. Tap "⬛ Dashboard" or "↕ Txns"
2. Tap "＋ Add Transaction"
3. Select Income or Expense
4. Enter amount and category
5. Choose which account
6. Add optional note
7. Tap "Save Transaction"

### Setting a Budget
1. Tap "🎯 Budget"
2. Tap "＋ Set Budget"
3. Select a category
4. Enter monthly budget amount
5. Tap "Save Budget"

### Adding an Investment
1. Tap "📈 Invest"
2. Tap "＋ Add"
3. Name (e.g., FMETF, UITF, Bitcoin)
4. Select type (stocks, bonds, UITF, crypto, etc.)
5. Enter amount invested
6. Current value (auto-fills if same)
7. Date invested
8. Tap "Save Investment"

## 🌐 Browser Support

- ✅ Safari (iOS) — Recommended
- ✅ Chrome (iOS) — Works, but home screen add slower
- ✅ Safari (Android) — Works
- ✅ Chrome (Android) — Works
- ✅ Desktop/Laptop — Full functionality

## 🆘 Troubleshooting

**Q: Data disappeared after I closed the app**
- A: Data is saved locally. If you cleared browser data, it's gone. Consider enabling cloud backup.

**Q: Can't add to home screen on iPhone**
- A: Make sure you're using Safari (not Chrome). Tap Share → scroll down → "Add to Home Screen"

**Q: PDF export not working**
- A: Use Safari instead of Chrome for better print dialog. Tap "⬇ PDF Report" → Print → Save as PDF

**Q: Is my data backed up?**
- A: No, by default it's only on your phone. Request Firebase integration for cloud backup.

**Q: Can I sync across devices?**
- A: Not yet. Cloud sync coming soon (Firebase integration available on request).

## 🚧 Future Enhancements

- ☁️ Cloud sync (Firebase/Supabase)
- 📧 Monthly email reports
- 📊 Advanced analytics & graphs
- 🔐 Password protection
- 💱 Multi-currency support
- 🏦 Bank account API integration
- 📲 Push notifications for budgets

## 📞 Support

- Having issues? Clear your browser cache: Settings → Safari → Clear History & Data
- Want to suggest a feature? Consider these options:
  - Cloud backup integration
  - Email reports
  - Advanced charts
  - Budget alerts

## 📜 License

This project is open source and available for personal use.

## 🙏 Credits

Built for Filipino financial independence. Made with ❤️ for managing personal finances in the Philippines.

---

**Get started:** Follow QUICK_START.md for deployment in 15 minutes!

**Questions?** The app is self-explanatory. Start by adding a few transactions to the dashboard.
