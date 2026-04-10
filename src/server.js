/**
 * Web Server for Email POC Dashboard
 * Provides REST API and real-time web interface
 */

const express = require('express');
const path = require('path');
const EmailService = require('./index');

const app = express();
const port = 3000;

// Initialize email service
const emailService = new EmailService();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// API Routes

/**
 * GET /api/status
 * Get current system status and metrics
 */
app.get('/api/status', (req, res) => {
  const report = emailService.getReport();
  res.json({
    status: 'running',
    timestamp: new Date(),
    reputation: report.reputation.reputation,
    reputationStatus: report.reputation.status,
    queueStats: report.campaign.queueStats,
    delivery: {
      hardBounces: report.delivery.hardBounceCount,
      softBounces: report.delivery.softBounceCount,
      complaints: report.delivery.complaintCount,
      unsubscribes: report.delivery.unsubscribeCount
    },
    metrics: {
      deliveryRate: report.reputation.rates.delivery,
      bounceRate: report.reputation.rates.bounce,
      complaintRate: report.reputation.rates.complaint,
      unsubscribeRate: report.reputation.rates.unsubscribe
    },
    recommendations: report.recommendations,
    rotationStats: report.campaign.rotationStats
  });
});

/**
 * GET /api/templates
 * Get available email templates
 */
app.get('/api/templates', (req, res) => {
  const templates = emailService.personalization.getAllTemplates();
  res.json({
    templates: ['welcome', 'promotional', 'newsletter'],
    available: templates.length > 0,
    list: templates
  });
});

/**
 * POST /api/campaign/start
 * Start a new email campaign
 */
app.post('/api/campaign/start', (req, res) => {
  const { csvPath = './data/sample_recipients.csv', template = 'promotional' } = req.body;

  res.json({
    message: 'Campaign starting...',
    csvPath,
    template,
    timestamp: new Date()
  });

  // Run campaign asynchronously
  emailService.startCampaign(csvPath, template)
    .then(() => {
      console.log('[API] Campaign completed');
    })
    .catch((error) => {
      console.error('[API] Campaign failed:', error.message);
    });
});

/**
 * POST /api/feedback/bounce
 * Simulate bounce feedback
 */
app.post('/api/feedback/bounce', (req, res) => {
  const { email, type = 'hard' } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  emailService.processBounce(email, type);
  const report = emailService.getReport();

  res.json({
    message: `${type} bounce processed for ${email}`,
    reputation: report.reputation.reputation,
    status: report.reputation.status
  });
});

/**
 * POST /api/feedback/complaint
 * Simulate complaint feedback
 */
app.post('/api/feedback/complaint', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  emailService.processComplaint(email);
  const report = emailService.getReport();

  res.json({
    message: `Complaint processed for ${email}`,
    reputation: report.reputation.reputation,
    status: report.reputation.status
  });
});

/**
 * POST /api/feedback/unsubscribe
 * Simulate unsubscribe
 */
app.post('/api/feedback/unsubscribe', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  emailService.processUnsubscribe(email);
  const report = emailService.getReport();

  res.json({
    message: `Unsubscribe processed for ${email}`,
    reputation: report.reputation.reputation,
    status: report.reputation.status
  });
});

/**
 * GET /api/blacklist
 * Get current blacklist
 */
app.get('/api/blacklist', (req, res) => {
  const stats = emailService.bounceHandler.getStats();
  res.json({
    hardBounces: stats.hardBounceList || [],
    complaints: stats.complaintList || [],
    unsubscribes: stats.unsubscribeList || [],
    total: stats.totalBlacklisted || 0
  });
});

/**
 * GET /api/report
 * Get full campaign report
 */
app.get('/api/report', (req, res) => {
  const report = emailService.getReport();
  res.json(report);
});

// Error handling
app.use((err, req, res, next) => {
  console.error('[API ERROR]', err.message);
  res.status(500).json({ error: err.message });
});

// Start server
app.listen(port, () => {
  console.log(`\n╔════════════════════════════════════════════════════╗`);
  console.log(`║   EMAIL POC SYSTEM - WEB DASHBOARD                ║`);
  console.log(`╚════════════════════════════════════════════════════╝\n`);
  console.log(`🎯 Server running at http://localhost:${port}`);
  console.log(`📊 Dashboard: http://localhost:${port}/dashboard.html`);
  console.log(`📡 API Base: http://localhost:${port}/api\n`);
  console.log(`Available API Endpoints:`);
  console.log(`  GET  /api/status          - System status & metrics`);
  console.log(`  GET  /api/templates       - Available templates`);
  console.log(`  GET  /api/blacklist       - Current blacklist`);
  console.log(`  GET  /api/report          - Full campaign report`);
  console.log(`  POST /api/campaign/start  - Start new campaign`);
  console.log(`  POST /api/feedback/bounce - Process bounce`);
  console.log(`  POST /api/feedback/complaint - Process complaint`);
  console.log(`  POST /api/feedback/unsubscribe - Process unsubscribe\n`);
});

module.exports = app;
