/**
 * Bounce & Complaint Handler
 * Tracks bounces, complaints, and manages blacklists
 */

class BounceComplaintHandler {
  constructor() {
    this.hardBounces = new Set();
    this.softBounces = new Map(); // email -> count
    this.complaints = new Set();
    this.unsubscribes = new Set();
    
    this.softBounceThreshold = 3;
    this.mailboxFullThreshold = 5;

    this.stats = {
      hardBounceCount: 0,
      softBounceCount: 0,
      complaintCount: 0,
      unsubscribeCount: 0
    };
  }

  /**
   * Handle hard bounce (permanent)
   */
  hardBounce(email, reason = 'Invalid email') {
    if (!this.hardBounces.has(email)) {
      this.hardBounces.add(email);
      this.stats.hardBounceCount++;
      console.log(`[BOUNCE] Hard bounce: ${email} - ${reason}`);
      return true;
    }
    return false;
  }

  /**
   * Handle soft bounce (temporary)
   */
  softBounce(email, reason = 'Mailbox full') {
    const count = this.softBounces.get(email) || 0;
    const newCount = count + 1;

    this.softBounces.set(email, newCount);
    
    if (newCount === 1) {
      this.stats.softBounceCount++;
    }

    console.log(`[BOUNCE] Soft bounce: ${email} - ${reason} (Attempt ${newCount})`);

    // Move to hard bounce if threshold exceeded
    if (newCount >= this.softBounceThreshold) {
      this.hardBounce(email, 'Soft bounce threshold exceeded');
      this.softBounces.delete(email);
      return true; // Remove from list
    }

    return false; // Keep retrying
  }

  /**
   * Handle complaint
   */
  complaint(email, reason = 'Spam complaint') {
    if (!this.complaints.has(email)) {
      this.complaints.add(email);
      this.stats.complaintCount++;
      console.log(`[COMPLAINT] Complaint received: ${email} - ${reason}`);
      return true;
    }
    return false;
  }

  /**
   * Handle unsubscribe
   */
  unsubscribe(email) {
    if (!this.unsubscribes.has(email)) {
      this.unsubscribes.add(email);
      this.stats.unsubscribeCount++;
      console.log(`[UNSUBSCRIBE] Unsubscribe request: ${email}`);
      return true;
    }
    return false;
  }

  /**
   * Check if email is blacklisted
   */
  isBlacklisted(email) {
    return this.hardBounces.has(email) || 
           this.complaints.has(email) || 
           this.unsubscribes.has(email);
  }

  /**
   * Check if email can be retried (is soft bounce but not exceeded)
   */
  canRetry(email) {
    const softBounceCount = this.softBounces.get(email) || 0;
    return softBounceCount > 0 && softBounceCount < this.softBounceThreshold;
  }

  /**
   * Get whitelist of valid emails
   */
  getWhitelist(allEmails) {
    return allEmails.filter(email => !this.isBlacklisted(email));
  }

  /**
   * Get statistics
   */
  getStats() {
    return {
      ...this.stats,
      hardBounceList: Array.from(this.hardBounces),
      softBounces: Object.fromEntries(this.softBounces),
      complaintList: Array.from(this.complaints),
      unsubscribeList: Array.from(this.unsubscribes),
      totalBlacklisted: this.hardBounces.size + this.complaints.size + this.unsubscribes.size
    };
  }

  /**
   * Export blacklist
   */
  exportBlacklist() {
    return {
      hardBounces: Array.from(this.hardBounces),
      complaints: Array.from(this.complaints),
      unsubscribes: Array.from(this.unsubscribes)
    };
  }

  /**
   * Import blacklist
   */
  importBlacklist(blacklist) {
    if (blacklist.hardBounces) {
      blacklist.hardBounces.forEach(email => this.hardBounces.add(email));
    }
    if (blacklist.complaints) {
      blacklist.complaints.forEach(email => this.complaints.add(email));
    }
    if (blacklist.unsubscribes) {
      blacklist.unsubscribes.forEach(email => this.unsubscribes.add(email));
    }
    console.log('[BOUNCE] Blacklist imported');
  }

  /**
   * Clear metrics (for recovery)
   */
  resetSoftBounces() {
    this.softBounces.clear();
    console.log('[BOUNCE] Soft bounces cleared - reputation recovery in progress');
  }
}

module.exports = BounceComplaintHandler;
