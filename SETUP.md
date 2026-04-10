# Installation & Setup Guide

## Prerequisites

- Node.js 14+ 
- npm 6+

## Step 1: Clone Repository

```bash
git clone https://github.com/username/email-poc-system.git
cd email-poc-system
```

## Step 2: Install Dependencies

```bash
npm install
```

This will install:
- **express** - Web framework
- **nodemailer** - Email transport
- **csv-parser** - CSV file processing
- **uuid** - Unique ID generation

## Step 3: Run Demo Test

```bash
npm test
```

The demo will:
- Create a sample CSV file with test recipients
- Initialize the email service
- Run promotional and newsletter campaigns
- Display detailed metrics and recommendations

## Step 4: Configure for Production

### SMTP Configuration

Update the transporter in `src/index.js`:

```javascript
this.transporter = nodemailer.createTransport({
  host: 'your-smtp-host.com',
  port: 587,
  secure: false,
  auth: {
    user: 'your-email@example.com',
    pass: 'your-password'
  }
});
```

### Environment Variables

Create a `.env` file:

```
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASS=your-password
CONCURRENT_EMAILS=5
```

Load in your code:

```javascript
require('dotenv').config();
```

## Step 5: Prepare Your CSV

Create a CSV file with headers:
- `firstName`
- `lastName`
- `email`
- `company`
- `product`
- `discount`
- `monthName`
- `expiryDate`

Example:
```csv
firstName,lastName,email,company,product,discount,monthName,expiryDate
John,Doe,john@example.com,Tech Inc,Premium,25,April,2026-04-30
```

## Step 6: Run Your Campaign

```javascript
const EmailService = require('./src/index');

async function runCampaign() {
  const service = new EmailService();
  
  // Run with your CSV file
  await service.startCampaign('./path/to/your/recipients.csv', 'promotional');
  
  // View results
  service.printReport();
}

runCampaign().catch(console.error);
```

## Step 7: Advanced Configuration

### Custom Domains and IPs

```javascript
const service = new EmailService();

// Add custom sending domain
service.rotation.addDomain('send4.yourdomain.com');

// Add custom sending IP
service.rotation.addIP('192.168.1.200');
```

### Custom Templates

```javascript
service.personalization.registerTemplate('custom_subject',
  'Your Subject: {{firstName}}');

service.personalization.registerTemplate('custom_body',
  'Your email body here\nCompany: {{company}}');
```

### Queue Configuration

```javascript
// Increase concurrent emails
service.queue.concurrency = 10;

// Monitor queue
const stats = service.queue.getStats();
console.log(stats);
```

## Troubleshooting

### ECONNREFUSED when sending emails
- Verify SMTP host and port
- Check credentials
- Ensure firewall allows SMTP

### CSV is not loading
- Verify file path exists
- Check CSV format (headers must match)
- Ensure no BOM in file

### Reputation dropping too fast
- Review bounce/complaint rates
- Check if list contains valid emails
- Validate template personalization

### Node version issues
- Update Node.js: `nvm install 16` or download from nodejs.org
- Verify version: `node --version`

## Directory Structure

```
email-poc-system/
├── src/                          # Source code
│   ├── index.js                 # Main EmailService
│   ├── queue.js                 # Queue management
│   ├── rotation.js              # Domain/IP rotation
│   ├── personalization.js       # Template personalization
│   ├── bounce.js                # Bounce handling
│   ├── reputation.js            # Reputation management
│   ├── csvProcessor.js          # CSV processing
│   └── test.js                  # Demo/test script
├── data/                         # Data files
│   └── sample_recipients.csv    # Sample recipient list
├── .github/                     # GitHub specific files
│   └── CONTRIBUTING.md          # Contribution guidelines
├── package.json                 # Dependencies
├── .gitignore                   # Git ignore rules
├── README.md                    # Main documentation
├── ARCHITECTURE.md              # System architecture
├── SETUP.md                     # This file
└── LICENSE                      # MIT License
```

## Next Steps

1. Read [ARCHITECTURE.md](ARCHITECTURE.md) for system design
2. Check [README.md](README.md) for API reference
3. Review [examples/](examples/) for code samples
4. Set up production SMTP configuration
5. Configure domain and IP rotation
6. Implement feedback loops for bounces/complaints

## Support

For issues, check the README or create a GitHub issue with:
- Your Node.js version
- Error messages
- Steps to reproduce
- Environment details

## Additional Resources

- [Nodemailer Documentation](https://nodemailer.com/)
- [Email Best Practices](https://www.mailgun.com/blog/deliverability/email-authentication/)
- [SMTP Standards](https://tools.ietf.org/html/rfc5321)
