# 🚀 PUSH YOUR PROJECT TO GITHUB - 3 EASY STEPS

## **STEP 1: Run the Automated Script**

1. Open File Explorer: `c:\Users\Sudha Verma\OneDrive\Documents\OneDrive\Desktop\Emailassignment`
2. Find file: **`push-to-github.ps1`**
3. **Right-click** on it
4. Select **"Run with PowerShell as Administrator"**
5. Watch it work! ✨

The script will:
- ✅ Install Git automatically
- ✅ Configure Git
- ✅ Initialize repository
- ✅ Stage all files
- ✅ Create commit
- ✅ Push to GitHub

---

## **STEP 2: Enter GitHub Credentials**

When prompted, enter:
- **Username:** Your GitHub username
- **Password:** Your GitHub password or Personal Access Token

---

## **STEP 3: Done! ✅**

Visit your repository:
**https://github.com/arpit58/Email_POC**

Your project is now online for anyone to clone and run!

---

## **If the script has issues:**

**Alternative Method (Manual):**
```powershell
# Run these commands one at a time in PowerShell as Administrator
cd "c:\Users\Sudha Verma\OneDrive\Documents\OneDrive\Desktop\Emailassignment"
git init
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
git add -A
git commit -m "Initial commit: Email POC System"
git remote add origin https://github.com/arpit58/Email_POC.git
git branch -M main
git push -u origin main
```

---

## **After Push: How Others Use Your Project**

Anyone can now easily get your project:

```powershell
git clone https://github.com/arpit58/Email_POC.git
cd Email_POC
npm install
npm run web
```

Then visit: **http://localhost:3000/dashboard.html**

---

**That's it! 🎉**
