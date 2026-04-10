# How to Push Email POC to GitHub

Follow these exact steps to push your project to: **https://github.com/arpit58/Email_POC**

## Step 1: Install Git

### **Windows Users:**

1. Download Git from: **https://git-scm.com/download/win**
2. Run the installer
3. Click "Next" through all options (keep defaults)
4. Click "Install"
5. Click "Finish"
6. **Restart PowerShell/Command Prompt**
7. Verify installation:
   ```powershell
   git --version
   ```

### **Alternative: Using Chocolatey (if installed)**
```powershell
choco install git -y
```

---

## Step 2: Configure Git (First Time Only)

Run these commands in PowerShell:

```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

Replace with your real name and GitHub email.

---

## Step 3: Navigate to Project Directory

```powershell
cd "c:\Users\Sudha Verma\OneDrive\Documents\OneDrive\Desktop\Emailassignment"
```

---

## Step 4: Initialize Git Repository

```powershell
git init
```

---

## Step 5: Add All Files

```powershell
git add -A
```

---

## Step 6: Create Initial Commit

```powershell
git commit -m "Initial commit: High-volume email POC system with dashboard"
```

---

## Step 7: Add Remote Repository

```powershell
git remote add origin https://github.com/arpit58/Email_POC.git
```

---

## Step 8: Push to GitHub

### **Using Personal Access Token (Recommended):**

1. Go to **GitHub Settings → Developer settings → Personal access tokens**
2. Click "Generate new token"
3. Select scopes: `repo`, `read:repo_hook`
4. Copy the token
5. In PowerShell, run:
   ```powershell
   git branch -M main
   git push -u origin main
   ```
6. When prompted for password, paste the token

### **Using HTTPS (Username & Password):**

```powershell
git branch -M main
git push -u origin main
```

When prompted:
- **Username:** Your GitHub username
- **Password:** Your GitHub password (or personal access token)

### **Using SSH (Most Secure):**

1. Generate SSH key:
   ```powershell
   ssh-keygen -t ed25519 -C "your.email@example.com"
   ```
2. Press Enter for all prompts
3. Copy key:
   ```powershell
   Get-Content $HOME\.ssh\id_ed25519.pub | Set-Clipboard
   ```
4. Go to **GitHub Settings → SSH Keys → New SSH Key**
5. Paste the key and save
6. Update remote:
   ```powershell
   git remote remove origin
   git remote add origin git@github.com:arpit58/Email_POC.git
   ```
7. Push:
   ```powershell
   git branch -M main
   git push -u origin main
   ```

---

## Step 9: Verify Push

1. Go to https://github.com/arpit58/Email_POC
2. You should see all your files there
3. Check that README.md, ARCHITECTURE.md, and src/ folder are visible

---

## Complete Script (All Steps Together)

Once Git is installed, run this entire block:

```powershell
cd "c:\Users\Sudha Verma\OneDrive\Documents\OneDrive\Desktop\Emailassignment"
git init
git add -A
git commit -m "Initial commit: High-volume email POC system with dashboard"
git remote add origin https://github.com/arpit58/Email_POC.git
git branch -M main
git push -u origin main
```

Then enter your GitHub credentials when prompted.

---

## Troubleshooting

### **"git: The term 'git' is not recognized"**
- Git is not installed
- Restart PowerShell after installing
- Or use Git Bash instead of PowerShell

### **"remote already exists"**
```powershell
git remote remove origin
git remote add origin https://github.com/arpit58/Email_POC.git
```

### **"fatal: destination path already exists"**
```powershell
rm -r .git
git init
```

### **"Permission denied (publickey)"**
- Use HTTPS instead of SSH
- Or generate SSH key properly

### **Push rejected**
- Create empty GitHub repo without README
- Ensure you're pushing to correct URL
- Check credentials

---

## After Push: Others Can Clone Your Project

Once pushed, anyone can clone it:

```powershell
git clone https://github.com/arpit58/Email_POC.git
cd Email_POC
npm install
npm run web
```

Then open: **http://localhost:3000/dashboard.html**

---

## Making Future Updates

After the initial push, making updates is simple:

```powershell
# Make changes to your files

# Stage changes
git add -A

# Commit
git commit -m "Describe your changes"

# Push
git push origin main
```

---

## Next Steps

1. ✅ Install Git
2. ✅ Run the complete script above
3. ✅ Verify on GitHub
4. ✅ Share the GitHub link with others
5. ✅ They can easily clone and run locally

---

**Questions?** Check the GitHub repository: https://github.com/arpit58/Email_POC

Happy coding! 🚀
