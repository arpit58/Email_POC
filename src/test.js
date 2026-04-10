/**
 * Test/Demo Script
 * Demonstrates how to use the email sending system
 */

const EmailService = require('./index');
const fs = require('fs');
const path = require('path');

// Create sample CSV file if it doesn't exist
function createSampleCSV() {
  const csvPath = path.join(__dirname, '../data/sample_recipients.csv');
  const csvDir = path.dirname(csvPath);

  if (!fs.existsSync(csvDir)) {
    fs.mkdirSync(csvDir, { recursive: true });
  }

  const csvContent = `firstName,lastName,email,company,product,discount,monthName,expiryDate
John,Doe,john.doe@example.com,Acme Corp,Premium Plan,25,April,2026-04-30
Jane,Smith,jane.smith@example.com,Tech Innovations,Enterprise,30,April,2026-04-30
Bob,Johnson,bob.johnson@example.com,Global Solutions,Premium Plan,20,April,2026-04-30
Alice,Williams,alice.williams@example.com,Digital Ventures,Standard,15,April,2026-04-30
Charlie,Brown,charlie.brown@example.com,Business Group,Premium Plan,25,April,2026-04-30
Diana,Garcia,diana.garcia@example.com,Cloud Systems,Enterprise,35,April,2026-04-30
Edward,Martinez,edward.martinez@example.com,Innovation Labs,Standard,15,April,2026-04-30`;

  fs.writeFileSync(csvPath, csvContent, 'utf-8');
  console.log(`Sample CSV created at: ${csvPath}\n`);
  return csvPath;
}

async function runDemo() {
  console.log('╔════════════════════════════════════════════════════╗');
  console.log('║   HIGH-VOLUME EMAIL SENDING POC - DEMO            ║');
  console.log('╚════════════════════════════════════════════════════╝\n');

  try {
    // Initialize service
    const emailService = new EmailService();

    // Create sample CSV
    const csvPath = createSampleCSV();

    // Run campaign with promotional template
    console.log('Starting promotional campaign...\n');
    const report = await emailService.startCampaign(csvPath, 'promotional');

    // Print detailed report
    emailService.printReport();

    // Simulate feedback events
    console.log('\n========== SIMULATING FEEDBACK EVENTS ==========\n');
    
    emailService.processBounce('john.doe@example.com', 'hard');
    emailService.processComplaint('jane.smith@example.com');
    emailService.processUnsubscribe('bob.johnson@example.com');
    
    console.log('\nUpdated Reputation Report:');
    const updatedReport = emailService.getReport();
    console.log(`Reputation Score: ${updatedReport.reputation.reputation}`);
    console.log(`Status: ${updatedReport.reputation.status}`);

    if (updatedReport.recommendations.length > 0) {
      console.log('\nRecommendations:');
      updatedReport.recommendations.forEach(rec => console.log(`• ${rec}`));
    }

    // Test newsletter campaign
    console.log('\n\n========== STARTING NEWSLETTER CAMPAIGN ==========\n');
    const newsletterReport = await emailService.startCampaign(csvPath, 'newsletter');
    emailService.printReport();

  } catch (error) {
    console.error('Error during demo:', error.message);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  runDemo().catch(console.error);
}

module.exports = { runDemo };
