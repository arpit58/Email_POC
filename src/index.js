/**
 * Email Service
 * Main orchestration service for the email sending system
 */

const nodemailer = require('nodemailer');
const EmailQueue = require('./queue');
const DomainIPRotation = require('./rotation');
const PersonalizationEngine = require('./personalization');
const BounceComplaintHandler = require('./bounce');
const ReputationManager = require('./reputation');
const CSVProcessor = require('./csvProcessor');

class EmailService {
  constructor() {
    this.queue = new EmailQueue(5); // 5 concurrent emails
    this.rotation = new DomainIPRotation();
    this.personalization = new PersonalizationEngine();
    this.bounceHandler = new BounceComplaintHandler();
    this.reputation = new ReputationManager();
    this.csvProcessor = new CSVProcessor();

    // Initialize transporter (in production, would use real SMTP)
    this.initializeTransporter();

    // Setup default templates
    this.setupDefaultTemplates();
  }

  /**
   * Initialize email transporter
   */
  initializeTransporter() {
    // Using a test transporter - in production, configure real SMTP
    this.transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email', // Test SMTP server
      port: 587,
      secure: false,
      auth: {
        user: 'test@example.com',
        pass: 'password'
      }
    });

    console.log('[SERVICE] Email transporter initialized');
  }

  /**
   * Setup default email templates
   */
  setupDefaultTemplates() {
    // Welcome email template
    this.personalization.registerTemplate('welcome_subject', 
      'Welcome {{firstName}}! Excited to have you on board');
    
    this.personalization.registerTemplate('welcome_body',
      `Hi {{firstName}} {{lastName}},

Welcome to our service! We're thrilled to have you join us.

Your account details:
- Email: {{email}}
- Company: {{company}}

If you have any questions, feel free to reach out.

Best regards,
The Team`);

    // Promotional email template
    this.personalization.registerTemplate('promotional_subject',
      'Special Offer for {{firstName}}: {{discount}}% Off');
    
    this.personalization.registerTemplate('promotional_body',
      `Hi {{firstName}},

We have an exclusive offer just for you!

{{discount}}% off on {{product}}
Valid until {{expiryDate}}

Visit our website to claim your offer.

Best regards,
The Team`);

    // Newsletter template
    this.personalization.registerTemplate('newsletter_subject',
      '{{monthName}} Newsletter - Latest Updates');
    
    this.personalization.registerTemplate('newsletter_body',
      `Hi {{firstName}},

Check out this month's highlights and updates customized for {{company}}.

We hope you find this valuable.

Best regards,
The Team`);

    console.log('[SERVICE] Default templates loaded');
  }

  /**
   * Load CSV file and prepare for sending
   */
  async loadCSVFile(filePath) {
    try {
      const records = await this.csvProcessor.processFile(filePath);
      console.log(`[SERVICE] ${records.length} records loaded from CSV`);
      return records;
    } catch (error) {
      console.error('[SERVICE] Error loading CSV:', error.message);
      throw error;
    }
  }

  /**
   * Validate and prepare records
   */
  validateRecords(records) {
    const validation = this.csvProcessor.validateRecords();
    console.log(`[SERVICE] Validated records - Valid: ${validation.valid.length}, Invalid: ${validation.invalid.length}`);
    return validation.valid;
  }

  /**
   * Queue email for sending
   */
  queueEmail(emailData, template = 'promotional') {
    // Check if already blacklisted
    if (this.bounceHandler.isBlacklisted(emailData.email)) {
      console.log(`[SERVICE] Skipping blacklisted email: ${emailData.email}`);
      return false;
    }

    try {
      // Personalize email
      const personalized = this.personalization.createPersonalizedEmail(emailData, template);

      // Add to queue with metadata
      const queueData = {
        id: emailData.id,
        email: emailData.email,
        subject: personalized.subject,
        body: personalized.html,
        template: template,
        domain: this.rotation.getNextDomain(),
        ip: this.rotation.getNextIP(),
        priority: emailData.priority || 0
      };

      this.queue.enqueue(queueData);
      this.reputation.reportSent();
      return true;
    } catch (error) {
      console.error(`[SERVICE] Error queuing email: ${error.message}`);
      return false;
    }
  }

  /**
   * Send email from queue
   */
  async sendEmail(emailData) {
    try {
      console.log(`[SERVICE] Sending email to: ${emailData.email} (Domain: ${emailData.domain}, IP: ${emailData.ip})`);

      // Simulate email sending
      const result = {
        accepted: [emailData.email],
        rejected: [],
        response: '250 Message sent'
      };

      // In production, would use: await this.transporter.sendMail(mailOptions);

      if (result.rejected.length === 0) {
        this.reputation.reportDelivery();
        console.log(`[SERVICE] Email delivered to: ${emailData.email}`);
        return { success: true, id: emailData.id };
      } else {
        this.reputation.reportHardBounce();
        this.bounceHandler.hardBounce(emailData.email, 'Delivery failed');
        console.error(`[SERVICE] Email rejected: ${emailData.email}`);
        return { success: false, id: emailData.id };
      }
    } catch (error) {
      console.error(`[SERVICE] Error sending email: ${error.message}`);
      this.reputation.reportSoftBounce();
      this.bounceHandler.softBounce(emailData.email, error.message);
      throw error;
    }
  }

  /**
   * Start sending campaign
   */
  async startCampaign(csvPath, template = 'promotional', options = {}) {
    console.log('\n========== CAMPAIGN START ==========');
    console.log(`[SERVICE] Starting campaign with template: ${template}`);

    try {
      // Load CSV
      const records = await this.loadCSVFile(csvPath);

      // Validate records
      const validRecords = this.csvProcessor.records;

      // Queue emails
      let queuedCount = 0;
      validRecords.forEach(record => {
        if (this.queueEmail(record, template)) {
          queuedCount++;
        }
      });

      console.log(`[SERVICE] ${queuedCount} emails queued out of ${records.length} records`);

      // Process queue
      console.log('[SERVICE] Starting queue processing...\n');
      
      return new Promise((resolve) => {
        const processingInterval = setInterval(async () => {
          if (this.queue.queue.length === 0 && this.queue.activeEmails === 0) {
            clearInterval(processingInterval);
            console.log('\n========== CAMPAIGN COMPLETE ==========\n');
            resolve(this.getReport());
          } else {
            await this.queue.processQueue((item) => this.sendEmail(item));
          }
        }, 1000);

        // Start initial processing
        this.queue.processQueue((item) => this.sendEmail(item));
      });
    } catch (error) {
      console.error('[SERVICE] Campaign failed:', error.message);
      throw error;
    }
  }

  /**
   * Simulate bounce feedback
   */
  processBounce(email, bounceType = 'hard') {
    if (bounceType === 'hard') {
      this.bounceHandler.hardBounce(email);
      this.reputation.reportHardBounce();
    } else {
      this.bounceHandler.softBounce(email);
      this.reputation.reportSoftBounce();
    }
  }

  /**
   * Simulate complaint feedback
   */
  processComplaint(email) {
    this.bounceHandler.complaint(email);
    this.reputation.reportComplaint();
  }

  /**
   * Simulate unsubscribe
   */
  processUnsubscribe(email) {
    this.bounceHandler.unsubscribe(email);
    this.reputation.reportUnsubscribe();
  }

  /**
   * Get comprehensive report
   */
  getReport() {
    return {
      campaign: {
        queueStats: this.queue.getStats(),
        rotationStats: this.rotation.getStats()
      },
      delivery: this.bounceHandler.getStats(),
      reputation: this.reputation.getReport(),
      recommendations: this.reputation.getRecommendations()
    };
  }

  /**
   * Print report to console
   */
  printReport() {
    const report = this.getReport();

    console.log('\n========== CAMPAIGN REPORT ==========\n');

    console.log('--- QUEUE STATISTICS ---');
    console.log(JSON.stringify(report.campaign.queueStats, null, 2));

    console.log('\n--- DELIVERY STATISTICS ---');
    console.log(`Sent: ${report.delivery.sentEmails}`);
    console.log(`Delivered: ${report.delivery.deliveredEmails}`);
    console.log(`Hard Bounces: ${report.delivery.hardBounceCount}`);
    console.log(`Soft Bounces: ${report.delivery.softBounceCount}`);
    console.log(`Complaints: ${report.delivery.complaintCount}`);
    console.log(`Unsubscribes: ${report.delivery.unsubscribeCount}`);

    console.log('\n--- ROTATION STATISTICS ---');
    console.log('Domain Usage:', report.campaign.rotationStats.domains);
    console.log('IP Usage:', report.campaign.rotationStats.ips);

    console.log('\n--- REPUTATION ---');
    console.log(`Score: ${report.reputation.reputation}`);
    console.log(`Status: ${report.reputation.status}`);
    console.log(`Delivery Rate: ${report.reputation.rates.delivery}%`);
    console.log(`Bounce Rate: ${report.reputation.rates.bounce}%`);
    console.log(`Complaint Rate: ${report.reputation.rates.complaint}%`);

    if (report.recommendations.length > 0) {
      console.log('\n--- RECOMMENDATIONS ---');
      report.recommendations.forEach(rec => console.log(`• ${rec}`));
    }

    console.log('\n====================================\n');
  }
}

module.exports = EmailService;
