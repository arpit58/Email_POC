/**
 * Domain & IP Rotation Strategy
 * Rotates sending domains and IPs to maintain sender reputation
 */

class DomainIPRotation {
  constructor() {
    this.sendingDomains = [
      'send1.example.com',
      'send2.example.com',
      'send3.example.com',
      'campaigns.example.com'
    ];

    this.sendingIPs = [
      '192.168.1.100',
      '192.168.1.101',
      '192.168.1.102',
      '192.168.1.103'
    ];

    this.domainIndex = 0;
    this.ipIndex = 0;
    this.domainUsageCount = new Map();
    this.ipUsageCount = new Map();

    // Track usage
    this.sendingDomains.forEach(d => this.domainUsageCount.set(d, 0));
    this.sendingIPs.forEach(ip => this.ipUsageCount.set(ip, 0));
  }

  /**
   * Get next domain in rotation
   */
  getNextDomain() {
    const domain = this.sendingDomains[this.domainIndex];
    this.domainIndex = (this.domainIndex + 1) % this.sendingDomains.length;
    this.domainUsageCount.set(domain, this.domainUsageCount.get(domain) + 1);
    return domain;
  }

  /**
   * Get next IP in rotation
   */
  getNextIP() {
    const ip = this.sendingIPs[this.ipIndex];
    this.ipIndex = (this.ipIndex + 1) % this.sendingIPs.length;
    this.ipUsageCount.set(ip, this.ipUsageCount.get(ip) + 1);
    return ip;
  }

  /**
   * Get domain based on load distribution
   */
  getLeastUsedDomain() {
    let minUsage = Infinity;
    let selectedDomain = this.sendingDomains[0];
    
    for (const [domain, count] of this.domainUsageCount.entries()) {
      if (count < minUsage) {
        minUsage = count;
        selectedDomain = domain;
      }
    }
    
    this.domainUsageCount.set(selectedDomain, minUsage + 1);
    return selectedDomain;
  }

  /**
   * Get IP based on load distribution
   */
  getLeastUsedIP() {
    let minUsage = Infinity;
    let selectedIP = this.sendingIPs[0];
    
    for (const [ip, count] of this.ipUsageCount.entries()) {
      if (count < minUsage) {
        minUsage = count;
        selectedIP = ip;
      }
    }
    
    this.ipUsageCount.set(selectedIP, minUsage + 1);
    return selectedIP;
  }

  /**
   * Reset usage when reputation needs recovery
   */
  resetUsage() {
    for (const domain of this.sendingDomains) {
      this.domainUsageCount.set(domain, 0);
    }
    for (const ip of this.sendingIPs) {
      this.ipUsageCount.set(ip, 0);
    }
    console.log('[ROTATION] Usage counters reset - reputation recovery in progress');
  }

  /**
   * Get rotation statistics
   */
  getStats() {
    return {
      domains: Object.fromEntries(this.domainUsageCount),
      ips: Object.fromEntries(this.ipUsageCount),
      totalDomains: this.sendingDomains.length,
      totalIPs: this.sendingIPs.length
    };
  }

  /**
   * Add new domain to rotation
   */
  addDomain(domain) {
    if (!this.sendingDomains.includes(domain)) {
      this.sendingDomains.push(domain);
      this.domainUsageCount.set(domain, 0);
      console.log(`[ROTATION] New domain added: ${domain}`);
    }
  }

  /**
   * Add new IP to rotation
   */
  addIP(ip) {
    if (!this.sendingIPs.includes(ip)) {
      this.sendingIPs.push(ip);
      this.ipUsageCount.set(ip, 0);
      console.log(`[ROTATION] New IP added: ${ip}`);
    }
  }
}

module.exports = DomainIPRotation;
