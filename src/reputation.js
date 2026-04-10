/**
 * Reputation Management System
 * Tracks and manages sender reputation metrics
 */

class ReputationManager {
  constructor() {
    this.reputation = 100; // Start with 100 score
    this.minReputation = 0;
    this.maxReputation = 100;

    this.metrics = {
      sentEmails: 0,
      deliveredEmails: 0,
      bouncedEmails: 0,
      complaintsCount: 0,
      unsubscribesCount: 0,
      openRate: 0,
      clickRate: 0,
      spamReportRate: 0
    };

    this.penalties = {
      hardBounce: -5,
      softBounce: -1,
      complaint: -10,
      unsubscribe: -2,
      lowEngagement: -3
    };

    this.rewards = {
      delivery: 1,
      open: 0.5,
      click: 1
    };

    this.reputationHistory = [];
    this.alerts = [];
  }

  /**
   * Report email sent
   */
  reportSent() {
    this.metrics.sentEmails++;
    if (this.metrics.sentEmails % 100 === 0) {
      console.log(`[REPUTATION] ${this.metrics.sentEmails} emails sent`);
    }
  }

  /**
   * Report email delivered
   */
  reportDelivery() {
    this.metrics.deliveredEmails++;
    this.adjustReputation(this.rewards.delivery);
  }

  /**
   * Report hard bounce
   */
  reportHardBounce() {
    this.metrics.bouncedEmails++;
    this.adjustReputation(this.penalties.hardBounce);
  }

  /**
   * Report soft bounce
   */
  reportSoftBounce() {
    this.metrics.bouncedEmails++;
    this.adjustReputation(this.penalties.softBounce);
  }

  /**
   * Report complaint
   */
  reportComplaint() {
    this.metrics.complaintsCount++;
    this.adjustReputation(this.penalties.complaint);
    this.checkAlerts();
  }

  /**
   * Report unsubscribe
   */
  reportUnsubscribe() {
    this.metrics.unsubscribesCount++;
    this.adjustReputation(this.penalties.unsubscribe);
  }

  /**
   * Report email opened
   */
  reportOpen() {
    this.adjustReputation(this.rewards.open);
    this.updateEngagementRate();
  }

  /**
   * Report email click
   */
  reportClick() {
    this.adjustReputation(this.rewards.click);
    this.updateEngagementRate();
  }

  /**
   * Adjust reputation score
   */
  adjustReputation(points) {
    this.reputation = Math.max(this.minReputation, Math.min(this.maxReputation, this.reputation + points));
    this.reputationHistory.push({
      timestamp: new Date(),
      score: this.reputation,
      change: points
    });
  }

  /**
   * Calculate delivery rate
   */
  getDeliveryRate() {
    if (this.metrics.sentEmails === 0) return 0;
    return ((this.metrics.deliveredEmails / this.metrics.sentEmails) * 100).toFixed(2);
  }

  /**
   * Calculate bounce rate
   */
  getBounceRate() {
    if (this.metrics.sentEmails === 0) return 0;
    return ((this.metrics.bouncedEmails / this.metrics.sentEmails) * 100).toFixed(2);
  }

  /**
   * Calculate complaint rate
   */
  getComplaintRate() {
    if (this.metrics.sentEmails === 0) return 0;
    return ((this.metrics.complaintsCount / this.metrics.sentEmails) * 100).toFixed(4);
  }

  /**
   * Calculate unsubscribe rate
   */
  getUnsubscribeRate() {
    if (this.metrics.sentEmails === 0) return 0;
    return ((this.metrics.unsubscribesCount / this.metrics.sentEmails) * 100).toFixed(3);
  }

  /**
   * Update engagement rates
   */
  updateEngagementRate() {
    if (this.metrics.deliveredEmails > 0) {
      this.metrics.openRate = ((this.metrics.openRate * (this.metrics.deliveredEmails - 1) + 1) / this.metrics.deliveredEmails).toFixed(2);
    }
  }

  /**
   * Check reputation alerts
   */
  checkAlerts() {
    if (this.reputation < 50) {
      this.alerts.push({
        level: 'critical',
        message: `Critical reputation: ${this.reputation}`,
        timestamp: new Date()
      });
      console.warn(`[ALERT] CRITICAL: Reputation at ${this.reputation}`);
    } else if (this.reputation < 70) {
      this.alerts.push({
        level: 'warning',
        message: `Low reputation: ${this.reputation}`,
        timestamp: new Date()
      });
      console.warn(`[ALERT] WARNING: Reputation at ${this.reputation}`);
    }
  }

  /**
   * Get reputation status
   */
  getStatus() {
    if (this.reputation >= 80) return 'excellent';
    if (this.reputation >= 60) return 'good';
    if (this.reputation >= 40) return 'fair';
    return 'poor';
  }

  /**
   * Get full reputation report
   */
  getReport() {
    return {
      reputation: this.reputation,
      status: this.getStatus(),
      metrics: this.metrics,
      rates: {
        delivery: this.getDeliveryRate(),
        bounce: this.getBounceRate(),
        complaint: this.getComplaintRate(),
        unsubscribe: this.getUnsubscribeRate()
      },
      recentHistory: this.reputationHistory.slice(-10),
      alerts: this.alerts.slice(-5)
    };
  }

  /**
   * Recommend actions
   */
  getRecommendations() {
    const recommendations = [];

    if (this.getBounceRate() > 5) {
      recommendations.push('High bounce rate detected. Review list quality and sender configuration.');
    }

    if (this.getComplaintRate() > 0.3) {
      recommendations.push('Complaint rate too high. Review content and recipient engagement.');
    }

    if (this.reputation < 50) {
      recommendations.push('Critical reputation level. Pause campaigns and investigate issues.');
    }

    if (this.reputation < 70 && this.metrics.sentEmails > 1000) {
      recommendations.push('Reputation declining. Rotate sending infrastructure and review content.');
    }

    return recommendations;
  }
}

module.exports = ReputationManager;
