/**
 * Queue Management System
 * Handles queuing and processing of emails with priority and retry logic
 */

class EmailQueue {
  constructor(concurrency = 5) {
    this.queue = [];
    this.processing = false;
    this.concurrency = concurrency;
    this.activeEmails = 0;
    this.stats = {
      queued: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      retried: 0
    };
  }

  /**
   * Add email to queue
   */
  enqueue(emailData) {
    const queueItem = {
      id: emailData.id,
      email: emailData.email,
      subject: emailData.subject,
      body: emailData.body,
      priority: emailData.priority || 0,
      retries: 0,
      maxRetries: 3,
      timestamp: Date.now(),
      status: 'queued'
    };
    
    this.queue.push(queueItem);
    this.stats.queued++;
    console.log(`[QUEUE] Email queued: ${emailData.id} (Total: ${this.queue.length})`);
  }

  /**
   * Get next item from queue (priority-based)
   */
  dequeue() {
    if (this.queue.length === 0) return null;
    
    // Sort by priority (higher first), then by timestamp
    this.queue.sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return a.timestamp - b.timestamp;
    });
    
    return this.queue.shift();
  }

  /**
   * Process queue with callback function
   */
  async processQueue(processorFn) {
    this.processing = true;
    
    while (this.queue.length > 0 && this.activeEmails < this.concurrency) {
      this.activeEmails++;
      const item = this.dequeue();
      
      if (!item) break;
      
      this.stats.processing++;
      
      // Process asynchronously without blocking
      this.processItem(item, processorFn)
        .then(() => {
          this.activeEmails--;
          this.stats.completed++;
          this.stats.processing--;
        })
        .catch((error) => {
          this.activeEmails--;
          this.stats.processing--;
          this.handleFailure(item, error, processorFn);
        });
    }
    
    this.processing = false;
  }

  /**
   * Process individual item
   */
  async processItem(item, processorFn) {
    try {
      await processorFn(item);
      item.status = 'sent';
      console.log(`[QUEUE] Email sent: ${item.id}`);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Handle failed items with retry logic
   */
  handleFailure(item, error, processorFn) {
    if (item.retries < item.maxRetries) {
      item.retries++;
      this.stats.retried++;
      console.log(`[QUEUE] Retrying email: ${item.id} (Attempt ${item.retries})`);
      this.enqueue(item);
    } else {
      item.status = 'failed';
      this.stats.failed++;
      console.error(`[QUEUE] Email failed after retries: ${item.id}`, error.message);
    }
  }

  /**
   * Get queue statistics
   */
  getStats() {
    return {
      ...this.stats,
      queueLength: this.queue.length,
      activeEmails: this.activeEmails
    };
  }

  /**
   * Clear queue
   */
  clear() {
    this.queue = [];
  }
}

module.exports = EmailQueue;
