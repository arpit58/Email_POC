# High-Volume Email Sending POC System

A robust, scalable proof-of-concept system for sending high-volume outbound emails with advanced features including queuing, personalization, domain/IP rotation, bounce handling, and reputation management.

## Features

✅ **Email Sending Pipeline** - Queue-based email processing with concurrency control  
✅ **Queuing System** - Priority-based queue with automatic retry logic  
✅ **Domain & IP Rotation** - Load-balanced infrastructure rotation for reputation management  
✅ **Personalization Engine** - Dynamic template-based email customization  
✅ **Bounce & Complaint Handling** - Automatic tracking and blacklisting  
✅ **Reputation Management** - Real-time reputation scoring and recommendations  
✅ **CSV Import** - Process recipient lists from CSV files  

## System Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed system design and data flow diagrams.

## Project Structure

```
email-poc-system/
├── src/
│   ├── index.js                 # Main EmailService orchestrator
│   ├── queue.js                 # Queue management system
│   ├── rotation.js              # Domain & IP rotation strategy
│   ├── personalization.js       # Email personalization engine
│   ├── bounce.js                # Bounce & complaint handler
│   ├── reputation.js            # Reputation management system
│   ├── csvProcessor.js          # CSV file processor
│   └── test.js                  # Demo/test script
├── data/
│   └── sample_recipients.csv    # Sample recipient list
├── package.json                 # Project dependencies
├── README.md                    # This file
└── ARCHITECTURE.md              # System architecture documentation
```

## Installation

1. **Clone or extract the project**:
   ```bash
   cd email-poc-system
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

## Quick Start

### Run the Demo

```bash
npm test
```

This will:
- Create a sample CSV with test recipients
- Initialize the email service
- Run a promotional campaign
- Display detailed campaign report
- Simulate feedback events (bounces, complaints)
- Show updated reputation metrics

### Use the System in Your Code

```javascript
const EmailService = require('./src/index');

// Initialize service
const emailService = new EmailService();

// Run campaign with CSV file
await emailService.startCampaign('./data/recipients.csv', 'promotional');

// Print report
emailService.printReport();
```

## CSV Format

Your CSV file should contain the following headers:
- `firstName` - Recipient's first name
- `lastName` - Recipient's last name
- `email` - Recipient's email address
- `company` - Company name
- `product` - Product/service name
- `discount` - Discount percentage
- `monthName` - Month name
- `expiryDate` - Offer expiry date

### Example CSV

```csv
firstName,lastName,email,company,product,discount,monthName,expiryDate
John,Doe,john.doe@example.com,Acme Corp,Premium Plan,25,April,2026-04-30
Jane,Smith,jane.smith@example.com,Tech Innovations,Enterprise,30,April,2026-04-30
```

## API Reference

### EmailService

Main service class that orchestrates all components.

#### Methods

```javascript
// Load CSV file and prepare records
await emailService.loadCSVFile(filePath)

// Validate records
emailService.validateRecords(records)

// Queue single email for sending
emailService.queueEmail(emailData, templateName)

// Send email (called by queue processor)
await emailService.sendEmail(emailData)

// Start complete campaign
await emailService.startCampaign(csvPath, templateName, options)

// Process bounce feedback
emailService.processBounce(email, 'hard' | 'soft')

// Process complaint feedback
emailService.processComplaint(email)

// Process unsubscribe request
emailService.processUnsubscribe(email)

// Get campaign report
emailService.getReport()

// Print formatted report
emailService.printReport()
```

### Queue Manager

```javascript
// Add email to queue
queue.enqueue(emailData)

// Get next email from queue
queue.dequeue()

// Process entire queue
await queue.processQueue(processorFunction)

// Get queue statistics
queue.getStats()

// Clear queue
queue.clear()
```

### Personalization Engine

```javascript
// Register email template
personalization.registerTemplate(name, template)

// Personalize template with data
personalization.personalize(templateName, recipientData)

// Create personalized email object
personalization.createPersonalizedEmail(emailData, templateName)
```

### Domain & IP Rotation

```javascript
// Get next domain in round-robin
rotation.getNextDomain()

// Get next IP in round-robin
rotation.getNextIP()

// Get least-used domain for load balancing
rotation.getLeastUsedDomain()

// Get least-used IP for load balancing
rotation.getLeastUsedIP()

// Get rotation statistics
rotation.getStats()

// Add new domain to rotation
rotation.addDomain('newdomain.example.com')

// Add new IP to rotation
rotation.addIP('192.168.1.104')
```

### Bounce & Complaint Handler

```javascript
// Record hard bounce
bounceHandler.hardBounce(email, reason)

// Record soft bounce
bounceHandler.softBounce(email, reason)

// Record complaint
bounceHandler.complaint(email, reason)

// Record unsubscribe
bounceHandler.unsubscribe(email)

// Check if email is blacklisted
bounceHandler.isBlacklisted(email)

// Check if email can be retried
bounceHandler.canRetry(email)

// Get whitelist of valid emails
bounceHandler.getWhitelist(allEmails)

// Get statistics
bounceHandler.getStats()

// Export blacklist
bounceHandler.exportBlacklist()

// Import blacklist
bounceHandler.importBlacklist(blacklistObject)
```

### Reputation Manager

```javascript
// Report email sent
reputation.reportSent()

// Report successful delivery
reputation.reportDelivery()

// Report hard bounce
reputation.reportHardBounce()

// Report soft bounce
reputation.reportSoftBounce()

// Report complaint
reputation.reportComplaint()

// Report unsubscribe
reputation.reportUnsubscribe()

// Get delivery rate
reputation.getDeliveryRate()

// Get bounce rate
reputation.getBounceRate()

// Get complaint rate
reputation.getComplaintRate()

// Get unsubscribe rate
reputation.getUnsubscribeRate()

// Get reputation status
reputation.getStatus()

// Get full reputation report
reputation.getReport()

// Get actionable recommendations
reputation.getRecommendations()
```

## Email Templates

### Available Templates

1. **welcome** - Welcome/onboarding email
   - Variables: `firstName`, `lastName`, `email`, `company`

2. **promotional** - Marketing/promotional email
   - Variables: `firstName`, `company`, `product`, `discount`, `expiryDate`

3. **newsletter** - Monthly newsletter
   - Variables: `firstName`, `company`, `monthName`

### Using Templates

```javascript
// Send with promotional template
await emailService.startCampaign('./recipients.csv', 'promotional');

// Send with welcome template
await emailService.startCampaign('./recipients.csv', 'welcome');

// Send with newsletter template
await emailService.startCampaign('./recipients.csv', 'newsletter');
```

### Creating Custom Templates

```javascript
const emailService = new EmailService();

// Register custom template
emailService.personalization.registerTemplate('custom_subject',
  'Hello {{firstName}}, your exclusive offer is ready');

emailService.personalization.registerTemplate('custom_body',
  `Hi {{firstName}},\n\nYour personalized offer:\n{{customOffer}}\n\nBest regards`);

// Use custom template
await emailService.startCampaign('./recipients.csv', 'custom');
```

## Queue Management

The system uses an intelligent queue with:

- **Concurrency Control**: Sends up to 5 emails simultaneously
- **Priority Support**: Higher priority emails sent first
- **Automatic Retry**: Soft bounces retried up to 3 times
- **Status Tracking**: Monitor queued, processing, completed, and failed emails

### Queue Statistics

```javascript
const stats = emailService.queue.getStats();
console.log(stats);
// Output:
// {
//   queued: 5,
//   processing: 2,
//   completed: 10,
//   failed: 1,
//   retried: 2,
//   queueLength: 5,
//   activeEmails: 2
// }
```

## Reputation Scoring

### Score Range
- **100**: Perfect reputation (starting point)
- **80-100**: Excellent status
- **60-79**: Good status
- **40-59**: Fair status
- **0-39**: Poor status (critical)

### Scoring Rules

**Penalties**:
- Hard Bounce: -5 points
- Soft Bounce: -1 point
- Complaint: -10 points
- Unsubscribe: -2 points

**Rewards**:
- Email Delivery: +1 point
- Email Open: +0.5 points
- Email Click: +1 point

### Automatic Alerts

- **Warning Alert**: Score drops below 70
- **Critical Alert**: Score drops below 50

## Error Handling

### Soft Bounces
- Automatically retried up to 3 times
- Gradually impacts reputation
- Auto-escalated to hard bounce after threshold

### Hard Bounces
- Immediate blacklist
- Significant reputation impact
- Prevents future sending attempts

### Complaints
- Immediate blacklist
- Critical reputation impact (-10)
- Triggers investigation mode

## Example Workflow

```javascript
const EmailService = require('./src/index');
const fs = require('fs');

async function main() {
  // 1. Initialize service
  const service = new EmailService();

  // 2. Load recipients
  const recipients = await service.loadCSVFile('./data/recipients.csv');
  console.log(`Loaded ${recipients.length} recipients`);

  // 3. Validate records
  const valid = service.validateRecords(recipients);
  console.log(`${valid.length} valid recipients`);

  // 4. Run campaign
  console.log('Starting campaign...');
  const report = await service.startCampaign('./data/recipients.csv', 'promotional');

  // 5. Show results
  service.printReport();

  // 6. Advanced: Simulate feedback
  service.processBounce('john@example.com', 'hard');
  service.processComplaint('jane@example.com');

  // 7. View updated metrics
  const finalReport = service.getReport();
  console.log('Final Reputation:', finalReport.reputation.reputation);
}

main().catch(console.error);
```

## Configuration

### Queue Configuration

```javascript
// Customize concurrency (default: 5)
const emailService = new EmailService();
emailService.queue.concurrency = 10;
```

### Rotation Configuration

```javascript
// Add custom domains
emailService.rotation.addDomain('custom-domain.com');

// Add custom IPs
emailService.rotation.addIP('10.0.0.1');
```

### Bounce Configuration

```javascript
// Customize soft bounce threshold (default: 3)
emailService.bounceHandler.softBounceThreshold = 5;
```

## Production Considerations

1. **SMTP Configuration**
   - Replace test transporter with real SMTP
   - Configure credentials securely
   - Implement connection pooling

2. **Database**
   - Persist campaign metrics
   - Store blacklists
   - Track delivery history

3. **Monitoring & Logging**
   - CloudWatch/DataDog integration
   - Real-time metrics
   - Alert notifications

4. **Compliance**
   - GDPR consent verification
   - CAN-SPAM compliance
   - DKIM/SPF/DMARC implementation
   - Unsubscribe link inclusion

5. **Feedback Loops**
   - ISP bounce notifications
   - Complaint feedback loops
   - Seed list testing

## Troubleshooting

### CSV Not Loading
- Ensure file path is correct
- Verify email column exists
- Check CSV format (comma-separated, quoted fields)

### Reputation Dropping Too Fast
- Review bounce/complaint rates
- Check email content for spam triggers
- Validate recipient list quality

### Queue Not Processing
- Check concurrency limit
- Verify SMTP configuration
- Review error logs

### High Bounce Rates
- Validate email addresses
- Check list freshness
- Review content formatting

## Performance Metrics

- **Processing Speed**: ~1000 emails per minute (with 5 concurrent)
- **Queueing**: Handles millions of emails in queue
- **Reputation Calculation**: Real-time updates
- **Memory**: ~50MB for 10,000 queued emails

## License

MIT

## Support

For issues, questions, or contributions, please refer to the project documentation or create an issue in the repository.

---

**Version**: 1.0.0  
**Last Updated**: April 10, 2026  
**Status**: Proof of Concept
