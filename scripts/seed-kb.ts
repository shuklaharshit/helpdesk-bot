import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { fileURLToPath } from 'url';

// __dirname shim for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Initialize Firebase Admin
initializeApp({
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || 'demo-project',
});

const db = getFirestore();

const KB_ARTICLES = [
  {
    title: 'How to Reset Your Password',
    category: 'Account Access',
    keywords: ['password', 'reset', 'login', 'forgot', 'account', 'access', 'locked'],
    content: `To reset your password:
1. Go to the login page and click "Forgot Password"
2. Enter your email address
3. Check your email for the reset link (check spam folder)
4. Click the link and create a new password
5. Your new password must be at least 8 characters with uppercase, lowercase, and numbers
6. Log in with your new password

If you don't receive the email within 5 minutes, contact IT support.`,
    updatedAt: new Date(),
  },
  {
    title: 'VPN Connection Issues',
    category: 'Network',
    keywords: ['vpn', 'connection', 'network', 'remote', 'access', 'disconnect', 'slow'],
    content: `Common VPN issues and solutions:

Connection Failed:
- Ensure you're using the latest VPN client (v3.2 or higher)
- Check your internet connection first
- Disable any other VPN or proxy software
- Restart the VPN client and try again

Slow Performance:
- Choose a server closer to your location
- Disconnect and reconnect to the VPN
- Close bandwidth-heavy applications

Frequent Disconnects:
- Update your VPN client to the latest version
- Check your firewall settings (allow ports 443, 1194)
- Switch to a different VPN protocol (try OpenVPN instead of IKEv2)`,
    updatedAt: new Date(),
  },
  {
    title: 'Email Not Syncing on Mobile',
    category: 'Email',
    keywords: ['email', 'mobile', 'sync', 'phone', 'outlook', 'iphone', 'android', 'not receiving'],
    content: `Steps to fix email sync issues:

For iOS:
1. Go to Settings > Mail > Accounts
2. Select your work email account
3. Toggle "Mail" off, wait 10 seconds, toggle back on
4. Check if sync frequency is set to "Push" or "Fetch"
5. Ensure Background App Refresh is enabled for Mail

For Android:
1. Go to Settings > Accounts > Your Work Email
2. Tap "Account sync" and ensure Mail is checked
3. Tap the three dots and select "Sync now"
4. If issue persists, remove and re-add the account

General:
- Ensure you have a stable internet connection
- Check if your mailbox is full (quota limit)
- Verify your password hasn't expired`,
    updatedAt: new Date(),
  },
  {
    title: 'Installing Software from Self-Service Portal',
    category: 'Software',
    keywords: ['software', 'install', 'application', 'self-service', 'portal', 'download', 'app'],
    content: `How to install approved software:

1. Open the Self-Service Portal (Start Menu > Company Self-Service)
2. Browse or search for the application you need
3. Click "Install" on the desired software
4. The installation will run automatically
5. Once complete, find the app in your Start Menu

Important Notes:
- You must be connected to the corporate network or VPN
- Some applications require a restart
- If software isn't listed, submit a request through the IT portal
- Do NOT download software from external websites without IT approval

Common Apps Available:
- Microsoft Office Suite
- Adobe Acrobat Reader
- Zoom
- Slack
- Visual Studio Code`,
    updatedAt: new Date(),
  },
  {
    title: 'Printer Not Responding',
    category: 'Hardware',
    keywords: ['printer', 'print', 'printing', 'not working', 'queue', 'stuck', 'offline'],
    content: `Troubleshooting printer issues:

Step 1: Check the Basics
- Is the printer powered on?
- Are there error messages on the printer display?
- Is there paper and toner/ink?
- Are there any paper jams?

Step 2: Check Your Computer
- Open Devices and Printers
- Right-click your printer and select "See what's printing"
- If documents are stuck, cancel all and restart the print spooler

Step 3: Reconnect
- Remove the printer from your computer
- Re-add it using the printer's IP address or network name
- Print a test page

Step 4: Restart Print Spooler
- Open Services (services.msc)
- Find "Print Spooler"
- Right-click and select "Restart"

If issue persists, submit a ticket with printer name and error details.`,
    updatedAt: new Date(),
  },
  {
    title: 'Laptop Running Slow',
    category: 'Performance',
    keywords: ['slow', 'performance', 'laptop', 'computer', 'freeze', 'lag', 'hang'],
    content: `Quick fixes for slow laptop performance:

Immediate Actions:
1. Restart your laptop (if not done in the last 24 hours)
2. Close unnecessary applications and browser tabs
3. Check Task Manager (Ctrl+Shift+Esc) for high CPU/Memory usage
4. Ensure you're connected to power (not running on battery)

Maintenance:
1. Run Windows Update (Start > Settings > Update)
2. Run Disk Cleanup (search for "Disk Cleanup" in Start)
3. Disable startup programs you don't need (Task Manager > Startup)
4. Clear browser cache and cookies

If the issue started recently:
- Check if any large updates or installations occurred
- Scan for malware using Windows Security
- Disconnect external devices and test

Still slow? Submit a ticket for hardware diagnostics.`,
    updatedAt: new Date(),
  },
  {
    title: 'Cannot Access Shared Drive',
    category: 'File Access',
    keywords: ['shared drive', 'network drive', 'access denied', 'file', 'folder', 'permission'],
    content: `Resolving shared drive access issues:

Common Causes:
1. Not connected to VPN (if working remotely)
2. Permissions not granted
3. Drive not mapped correctly
4. Network connectivity issues

Solutions:

Step 1: Verify VPN Connection
- If remote, ensure VPN is connected
- Check VPN status in system tray

Step 2: Re-map the Drive
- Open File Explorer
- Click "This PC" > "Map network drive"
- Select a drive letter
- Enter path: \\\\fileserver\\sharename
- Check "Reconnect at sign-in"
- Enter your credentials when prompted

Step 3: Request Access
- If you get "Access Denied", you may need permissions
- Submit a ticket with:
  - The shared drive path
  - What level of access you need (Read or Read/Write)
  - Business justification
  - Manager approval

Drive letters typically used:
- H: Home drive
- S: Shared departmental drive
- P: Project drives`,
    updatedAt: new Date(),
  },
  {
    title: 'Microsoft Teams Not Working',
    category: 'Communication',
    keywords: ['teams', 'microsoft teams', 'meeting', 'chat', 'video', 'call', 'not working'],
    content: `Fixing Microsoft Teams issues:

Teams Won't Start:
1. Close Teams completely (right-click system tray icon > Quit)
2. Restart Teams
3. If still failing, clear Teams cache:
   - Close Teams
   - Press Win+R, type: %appdata%\\Microsoft\\Teams
   - Delete all files in the folder
   - Restart Teams

Audio/Video Issues:
1. Click your profile picture > Settings > Devices
2. Test your microphone and camera
3. Ensure correct devices are selected
4. Grant Teams permission in Windows Settings > Privacy

Meeting Issues:
- Update Teams to the latest version
- Try joining via web browser instead
- Check your internet connection speed
- Disable VPN temporarily and test

Chat/Message Issues:
- Check your internet connection
- Sign out and sign back in
- Verify you're not in "Do Not Disturb" mode`,
    updatedAt: new Date(),
  },
  {
    title: 'Two-Factor Authentication Setup',
    category: 'Security',
    keywords: ['2fa', 'mfa', 'two-factor', 'authentication', 'authenticator', 'security', 'verify'],
    content: `Setting up Two-Factor Authentication (2FA):

Initial Setup:
1. Go to account.company.com/security
2. Click "Set up Two-Factor Authentication"
3. Download Microsoft Authenticator app on your phone
4. Scan the QR code with the app
5. Enter the 6-digit code to verify
6. Save your backup codes in a secure location

Using 2FA:
- When logging in, enter your password as usual
- Open Authenticator app and enter the 6-digit code
- Check "Trust this device" to reduce prompts on your primary device

Lost Access to Authenticator:
- Use one of your backup codes
- If no backup codes, contact IT support immediately
- You'll need to verify your identity before we can reset 2FA

Best Practices:
- Set up 2FA on multiple devices for backup
- Keep backup codes in a password manager
- Update your phone number in the system
- Never share your 2FA codes with anyone`,
    updatedAt: new Date(),
  },
  {
    title: 'Outlook Mailbox Full',
    category: 'Email',
    keywords: ['outlook', 'mailbox', 'full', 'quota', 'storage', 'limit', 'email', 'space'],
    content: `Managing a full mailbox:

Immediate Solutions:
1. Empty your Deleted Items folder (right-click > Empty Folder)
2. Empty your Junk Email folder
3. Delete large emails with attachments

Long-term Solutions:

Archive Old Emails:
1. Right-click your mailbox > New Folder
2. Create "Archive" folder
3. Move old emails (>1 year) to Archive
4. Consider using AutoArchive (File > Options > Advanced)

Download Attachments:
1. Save important attachments to OneDrive or shared drive
2. Delete the attachment from the email (keep the email text)

Reduce Inbox:
- Unsubscribe from newsletters you don't read
- Delete emails from automated systems after review
- Use Rules to auto-delete certain types of emails

Mailbox Limits:
- Standard mailbox: 50 GB
- Sent/Deleted items count toward quota
- Request expanded mailbox if business need exists

Check your current usage:
Right-click mailbox > Data File Properties`,
    updatedAt: new Date(),
  },
  {
    title: 'Forgotten Username',
    category: 'Account Access',
    keywords: ['username', 'forgot', 'user id', 'login', 'account', 'email'],
    content: `How to find your username:

Your username is typically:
- First initial + last name (jsmith)
- Or your full email address (john.smith@company.com)

Methods to Recover:

Method 1: Check Old Emails
- Look for emails from IT or system notifications
- Your username is often included in the signature

Method 2: Check Saved Credentials
- Windows: Control Panel > Credential Manager
- Look for company domain credentials

Method 3: Ask Your Manager
- Your manager can look up your username in the employee directory

Method 4: Contact IT
- Call the IT helpdesk: ext 5555
- Email: support@company.com
- Provide your full name and employee ID
- You may need to verify your identity

Note: Do NOT create a new account. Contact IT to recover your existing account.`,
    updatedAt: new Date(),
  },
  {
    title: 'Software License Activation Issues',
    category: 'Software',
    keywords: ['license', 'activation', 'software', 'key', 'expired', 'product key', 'office'],
    content: `Resolving license activation problems:

Microsoft Office Activation:
1. Open any Office app (Word, Excel)
2. Go to File > Account
3. Check activation status
4. If "Product Deactivated", click "Activate"
5. Sign in with your company email

If activation fails:
1. Close all Office apps
2. Press Win+R, type: services.msc
3. Find "Microsoft Office Click-to-Run Service"
4. Right-click > Restart
5. Reopen Office and try activating again

Other Software:
- Most company software activates automatically when connected to network
- Ensure you're on VPN if working remotely
- Check if license server is accessible

Get Help:
- If activation continues to fail, submit a ticket
- Include: Software name, version, and exact error message
- Screenshot of the error is helpful

Important: Never use personal licenses for work devices or purchase licenses independently. All software must be provisioned by IT.`,
    updatedAt: new Date(),
  },
  {
    title: 'Screen Sharing Not Working',
    category: 'Communication',
    keywords: ['screen sharing', 'share screen', 'teams', 'zoom', 'presentation', 'display'],
    content: `Troubleshooting screen sharing:

Microsoft Teams:
1. During a meeting, click "Share" button
2. If greyed out, check meeting permissions
3. Grant Teams screen recording permission:
   - Mac: System Preferences > Security > Privacy > Screen Recording
   - Windows: Settings > Privacy > Screen Recording

Zoom:
1. Click "Share Screen" button
2. Select the window or screen
3. If not working, reinstall Zoom with admin rights

Common Issues:

Black Screen When Sharing:
- Close and reopen the application you're sharing
- Share entire screen instead of specific window
- Update graphics drivers

Others Can't See Your Screen:
- Check if you selected the correct window
- Ensure the window isn't minimized
- Try stopping and restarting share

Permission Denied:
- You may not have presenter rights
- Ask the meeting organizer to make you a presenter
- Verify your account has proper licensing`,
    updatedAt: new Date(),
  },
  {
    title: 'Browser Issues and Compatibility',
    category: 'Software',
    keywords: ['browser', 'chrome', 'edge', 'firefox', 'website', 'not loading', 'slow', 'internet'],
    content: `Resolving browser problems:

Recommended Browsers:
- Primary: Microsoft Edge
- Alternative: Google Chrome
- Firefox (for specific legacy apps only)

Website Not Loading:

Step 1: Clear Cache and Cookies
- Chrome/Edge: Ctrl+Shift+Delete
- Select "All time"
- Check Cookies and Cached images
- Click "Clear data"

Step 2: Disable Extensions
- Extensions can interfere with websites
- Test in Incognito/Private mode first
- If works there, disable extensions one by one

Step 3: Reset Browser
- Edge: Settings > Reset settings > Restore defaults
- Chrome: Settings > Advanced > Reset

Compatibility Issues:
- Some internal tools require Edge or IE mode
- To enable IE mode in Edge:
  - Click ... > Settings > Default browser
  - Enable "Allow sites to be reloaded in IE mode"

Slow Performance:
- Close unnecessary tabs (keep under 10)
- Clear browsing data regularly
- Disable unused extensions
- Ensure browser is up to date

Still not working? Try a different browser or submit a ticket.`,
    updatedAt: new Date(),
  },
  {
    title: 'Video Conference Camera Not Working',
    category: 'Hardware',
    keywords: ['camera', 'webcam', 'video', 'not working', 'teams', 'zoom', 'meeting'],
    content: `Fixing camera issues for video calls:

Quick Checks:
1. Is there a physical camera cover/slider blocking the lens?
2. Is the camera light on?
3. Are you in another app that's using the camera?

Windows Settings:
1. Go to Settings > Privacy > Camera
2. Ensure "Allow apps to access camera" is ON
3. Scroll down and enable for Teams/Zoom specifically

Application Settings:
- Teams: Settings > Devices > Camera
- Zoom: Settings > Video
- Select the correct camera from dropdown

Driver Issues:
1. Press Win+X > Device Manager
2. Expand "Cameras" or "Imaging devices"
3. Right-click your camera > Update driver
4. Restart computer after update

External Webcam:
- Unplug and plug back in
- Try a different USB port
- Test on another computer to rule out hardware failure

Still Not Working:
- Close all apps and restart computer
- Check Windows Update for firmware updates
- Test camera in Camera app (Start > Camera)
- If built-in laptop camera failed, submit ticket for hardware repair`,
    updatedAt: new Date(),
  },
  {
    title: 'Microphone Not Working in Meetings',
    category: 'Hardware',
    keywords: ['microphone', 'mic', 'audio', 'sound', 'not working', 'muted', 'cant hear me'],
    content: `Troubleshooting microphone issues:

Quick Checks:
1. Are you muted in the meeting? (red mic icon)
2. Is your headset properly connected?
3. Is the physical mute switch on your headset enabled?

Windows Sound Settings:
1. Right-click speaker icon in taskbar
2. Select "Sound settings"
3. Under Input, select your microphone
4. Click "Test" and speak - check if the bar moves
5. Adjust input volume if needed

Meeting App Settings:
- Teams: Settings > Devices > Microphone > Test
- Zoom: Settings > Audio > Test Microphone
- Ensure correct microphone is selected

Advanced Troubleshooting:

Privacy Settings:
- Settings > Privacy > Microphone
- Enable "Allow apps to access microphone"
- Enable for specific apps (Teams, Zoom)

Driver Update:
- Device Manager > Audio inputs and outputs
- Right-click your microphone > Update driver
- Restart computer

Headset Issues:
- Try unplugging and replugging
- Test with different USB port
- Try on another computer
- Consider using laptop's built-in mic temporarily

Audio Quality Poor:
- Reduce background noise
- Use push-to-talk feature
- Enable noise suppression in app settings
- Use a headset instead of built-in mic`,
    updatedAt: new Date(),
  },
  {
    title: 'OneDrive Sync Issues',
    category: 'File Access',
    keywords: ['onedrive', 'sync', 'cloud', 'file', 'not syncing', 'upload', 'download'],
    content: `Fixing OneDrive synchronization:

Check Sync Status:
- Look for OneDrive icon in system tray (cloud icon)
- Red X = not signed in
- Blue circle arrows = syncing
- Red circle = sync errors
- Green check = up to date

Common Solutions:

Restart OneDrive:
1. Right-click OneDrive icon
2. Click "Close OneDrive"
3. Search for OneDrive in Start menu
4. Launch it again

Reset OneDrive:
1. Press Win+R
2. Type: %localappdata%\\Microsoft\\OneDrive\\onedrive.exe /reset
3. Press Enter
4. Restart OneDrive after 1-2 minutes

Free Up Space:
- Check if your OneDrive is full (5 GB limit for personal, 1 TB for business)
- Delete unnecessary files or move to archive

File-Specific Issues:
- File name too long (limit: 260 characters)
- Invalid characters in name (< > : " | ? * /)
- File in use by another application

Selective Sync:
- Right-click OneDrive > Settings > Account > Choose folders
- Unselect large folders you don't need locally

If sync is permanently stuck, unlink and relink your account:
Settings > Account > Unlink this PC`,
    updatedAt: new Date(),
  },
  {
    title: 'Access Denied to Application',
    category: 'Permissions',
    keywords: ['access denied', 'permission', 'application', 'blocked', 'unauthorized', 'cannot open'],
    content: `Resolving application access issues:

Why Access is Denied:
1. You don't have a license for the application
2. Your role doesn't include this access
3. Access must be approved by manager
4. Security restrictions on your account

Immediate Steps:

Step 1: Verify You Need Access
- Is this application required for your job?
- Are there alternative tools you can use?
- Check with your team if they have access

Step 2: Check Licensing
- Some apps require specific licenses
- Ask your manager if your role includes this app
- IT can check license availability

Step 3: Request Access
Submit a ticket with:
- Application name and version
- Business justification (why you need it)
- Manager approval (required for most apps)
- Expected duration of need

Temporary Access:
- May be granted for project-specific needs
- Requires clear end date
- Must be approved by manager and security team

Common Applications:
- Salesforce: Sales/Marketing roles
- AutoCAD: Engineering/Design roles
- SAP: Finance/Operations roles
- Adobe Creative Suite: Design/Marketing roles

Turn-around time: 1-3 business days with manager approval`,
    updatedAt: new Date(),
  },
  {
    title: 'Computer Won\'t Turn On',
    category: 'Hardware',
    keywords: ['wont turn on', 'not starting', 'black screen', 'no power', 'dead', 'boot'],
    content: `Troubleshooting a computer that won't start:

Desktop Computer:

Step 1: Check Power
- Is the power cable connected firmly?
- Is the power strip/outlet working? (test with phone charger)
- Is the power supply switch on the back set to ON (I)?
- Try a different power outlet

Step 2: Check Display
- Is the monitor powered on?
- Is the monitor cable connected to both computer and monitor?
- Try a different monitor cable
- Press a key to wake from sleep mode

Step 3: Reset
- Unplug power cord
- Hold power button for 30 seconds
- Plug back in and try starting

Laptop Computer:

Step 1: Check Battery/Power
- Plug in the power adapter
- Check if charging light comes on
- Try a different outlet
- Verify power adapter is the correct one for your laptop

Step 2: Hard Reset
- Unplug power adapter
- Remove battery (if removable)
- Hold power button for 30 seconds
- Reconnect power adapter only (not battery)
- Try turning on

Warning Signs:
- Beeping sounds (note the pattern)
- Burning smell (unplug immediately)
- Unusual fan noise

If Still Not Working:
- Submit emergency ticket
- Provide: Computer model, serial number, any error messages
- For critical work, request a loaner laptop`,
    updatedAt: new Date(),
  },
  {
    title: 'WiFi Connection Problems',
    category: 'Network',
    keywords: ['wifi', 'wireless', 'connection', 'network', 'internet', 'not connecting', 'slow'],
    content: `Resolving WiFi connectivity issues:

Cannot Connect:

Step 1: Basic Checks
- Is WiFi enabled on your device? (check airplane mode)
- Are you selecting the correct network? (CorpNet-Secure)
- Are you in range of an access point?

Step 2: Forget and Reconnect
Windows:
1. Settings > Network & Internet > WiFi
2. Manage known networks
3. Select CorpNet-Secure > Forget
4. Reconnect and enter credentials

Mac:
1. System Preferences > Network > WiFi
2. Advanced > Find network > Remove
3. Reconnect

Step 3: Network Reset
- Windows: Settings > Network > Network reset
- Mac: Delete file /Library/Preferences/SystemConfiguration/com.apple.airport.preferences.plist

Slow Connection:

Troubleshooting:
- Run speed test: speedtest.net
- Expected speed: 100+ Mbps on campus
- Move closer to access point
- Switch to 5GHz band if available
- Disconnect from VPN and test

Frequent Disconnects:
- Update WiFi drivers
- Disable power saving for WiFi adapter:
  - Device Manager > Network adapters
  - Right-click WiFi adapter > Properties
  - Power Management > Uncheck "Allow computer to turn off"

Office Buildings:
- Level 1-3: CorpNet-Secure (primary)
- Guest WiFi: CorpGuest (for non-employees)
- Conference rooms: May require manual selection

Still having issues? Submit ticket with:
- Building and floor location
- Device type
- WiFi network name
- Specific error messages`,
    updatedAt: new Date(),
  },
  {
    title: 'File Recovery from Deleted Files',
    category: 'File Access',
    keywords: ['deleted', 'file recovery', 'restore', 'lost file', 'recycle bin', 'undelete'],
    content: `Recovering deleted files:

Recently Deleted:

Step 1: Check Recycle Bin
- Open Recycle Bin from desktop
- Search for your file by name
- Right-click > Restore
- File returns to original location

Step 2: OneDrive Version History
For files in OneDrive:
1. Go to onedrive.com
2. Navigate to Recycle bin (left sidebar)
3. Select file > Restore
4. OneDrive keeps deleted files for 30 days

Step 3: Previous Versions (Windows)
For local files:
1. Right-click the folder that contained the file
2. Select "Restore previous versions"
3. Choose a restore point from before deletion
4. Click "Restore" or "Open" to browse

Network Drive Recovery:
- Shared drives are backed up nightly
- Submit ticket with:
  - Exact file path and name
  - Approximate deletion date/time
  - Business justification for recovery

Recovery Timeframes:
- Recycle Bin: Immediate
- OneDrive: Up to 30 days
- Network Drives: Up to 90 days (from backups)
- Local files without backup: Not recoverable

Prevention:
- Save important files to OneDrive or shared drives
- Enable File History in Windows
- Never permanently delete without verification
- Use "Cut" instead of "Delete" when moving files

Important: File recovery from backup may take 1-2 business days. Act quickly!`,
    updatedAt: new Date(),
  },
  {
    title: 'Spam and Phishing Email Identification',
    category: 'Security',
    keywords: ['spam', 'phishing', 'suspicious email', 'scam', 'security', 'malware', 'virus'],
    content: `Identifying and handling suspicious emails:

Warning Signs of Phishing:

Red Flags:
- Urgent language ("Act now!", "Account suspended!")
- Requests for password or personal information
- Unexpected attachments or links
- Sender email doesn't match claimed organization
- Generic greetings ("Dear User" instead of your name)
- Poor grammar and spelling errors
- Mismatched links (hover to see real destination)

Common Phishing Tactics:
- Fake password reset emails
- Fake IT security alerts
- Invoice or shipping notifications you didn't expect
- Prize or lottery winnings
- CEO/executive requests for urgent wire transfers

What To Do:

If You Receive Suspicious Email:
1. DO NOT click any links or open attachments
2. DO NOT reply to the email
3. DO NOT provide any information
4. Forward to: security@company.com
5. Delete the email from your inbox

If You Clicked a Link:
1. Do not enter any credentials
2. Close the browser immediately
3. Submit urgent ticket to IT Security
4. Change your password from a different device
5. Enable 2FA if not already enabled

If You Entered Your Password:
1. Change password IMMEDIATELY at account.company.com
2. Submit urgent security ticket
3. Monitor your account for suspicious activity
4. IT will review your account for compromise

Legitimate Company Emails:
- Will come from @company.com addresses
- Will never ask for passwords via email
- Will address you by name
- Will not threaten account closure
- Will not require immediate action

When in doubt, verify by:
- Calling the sender directly (use number from company directory)
- Checking with your manager
- Contacting IT Security

Report all suspicious emails - help protect the company!`,
    updatedAt: new Date(),
  },
  {
    title: 'Mobile Device Management Setup',
    category: 'Mobile',
    keywords: ['mdm', 'mobile', 'device', 'phone', 'enroll', 'company portal', 'intune'],
    content: `Setting up your mobile device for work:

Required for:
- Accessing company email on mobile
- Installing company apps
- Accessing company resources

Setup Instructions:

iPhone/iPad:
1. Install "Company Portal" app from App Store
2. Open app and sign in with work email
3. Tap "Get access" or "Enroll"
4. Follow prompts to install management profile
5. When prompted, go to Settings > Profile Downloaded
6. Tap "Install" and enter device passcode
7. Return to Company Portal to complete setup

Android:
1. Install "Company Portal" app from Play Store
2. Open app and sign in with work email
3. Tap "Begin" to start enrollment
4. Grant required permissions
5. Follow on-screen instructions
6. Complete setup in Company Portal app

What Gets Managed:
- Company email and calendar
- Company apps and data
- Security policies (passcode requirement, encryption)

What Doesn't Get Managed:
- Personal apps and data
- Personal photos and contacts
- Phone calls and text messages
- Your personal email accounts

Security Requirements:
- Device must have a passcode (minimum 6 digits)
- Device encryption must be enabled
- Biometric unlock (recommended but optional)
- Device must be updated to latest OS

Removing Work Access:
- Open Company Portal > Settings > Remove
- Work apps and data will be removed
- Personal data remains untouched

Troubleshooting:
- "Device not compliant": Update OS or set passcode
- Email not syncing: Remove and re-add account
- Can't install profile (iOS): Settings > General > VPN & Device Management

Need help? Submit ticket with device type and specific error.`,
    updatedAt: new Date(),
  },
];

async function seedKB() {
  console.log('Starting KB seeding...');
  console.log(`Total articles to seed: ${KB_ARTICLES.length}`);

  const batch = db.batch();

  for (const article of KB_ARTICLES) {
    const docRef = db.collection('kb_articles').doc();
    batch.set(docRef, article);
  }

  await batch.commit();
  console.log('✓ KB articles seeded successfully!');
  console.log(`✓ ${KB_ARTICLES.length} articles added to Firestore`);

  process.exit(0);
}

seedKB().catch((error) => {
  console.error('Error seeding KB:', error);
  process.exit(1);
});
