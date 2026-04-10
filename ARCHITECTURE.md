# Email Sending Micro-System Architecture

## System Overview

This document describes the architecture of the high-volume outbound email POC system.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     EMAIL SENDING SYSTEM                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐          ┌──────────────────────────────┐    │
│  │  CSV Input   │────────>│  CSV Processor & Validator   │    │
│  │              │         │  • Parse CSV                 │    │
│  └──────────────┘         │  • Validate emails           │    │
│                           │  • Filter duplicates         │    │
│                           └───────────┬──────────────────┘    │
│                                       │                        │
│  ┌──────────────────────┐    ┌────────▼──────────────────┐    │
│  │  Personalization     │    │   Email Queue Manager     │    │
│  │  Engine              │◄───│  • Queue emails           │    │
│  │  • Templates         │    │  • Priority sorting       │    │
│  │  • Variable replace  │    │  • Retry logic            │    │
│  │  • Dynamic content   │    │  • Concurrency control    │    │
│  └──────────────────────┘    └────────┬──────────────────┘    │
│                                       │                        │
│  ┌──────────────────────┐    ┌────────▼──────────────────┐    │
│  │  Domain & IP         │───>│   Email Transporter      │    │
│  │  Rotation            │    │  • Send via SMTP         │    │
│  │  • Round-robin       │    │  • Log sending           │    │
│  │  • Load balancing    │    │  • Handle failures       │    │
│  │  • Reputation mgmt   │    └────────┬──────────────────┘    │
│  └──────────────────────┘             │                        │
│                                       │                        │
│  ┌──────────────────────┐    ┌────────▼──────────────────┐    │
│  │  Bounce &            │    │   Feedback Handlers      │    │
│  │  Complaint Handler   │◄───│  • Hard bounce events    │    │
│  │  • Hard bounces      │    │  • Soft bounce events    │    │
│  │  • Soft bounces      │    │  • Complaint events      │    │
│  │  • Blacklist mgmt    │    │  • Unsubscribe events    │    │
│  │  • Thresholds        │    └──────────────────────────┘    │
│  └──────┬───────────────┘                                      │
│         │                                                       │
│  ┌──────▼───────────────┐                                      │
│  │  Reputation Manager  │                                      │
│  │  • Score tracking    │                                      │
│  │  • Rate calculation  │                                      │
│  │  • Alerts & warnings │                                      │
│  │  • Recommendations   │                                      │
│  └──────────────────────┘                                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Component Details

### 1. CSV Processor
- **Purpose**: Accept and validate CSV files with recipient data
- **Capabilities**:
  - Parse CSV with quoted fields support
  - Validate email formats
  - Remove duplicates
  - Generate unique IDs for tracking

### 2. Email Queue Manager
- **Purpose**: Manage email sending queue with intelligent processing
- **Features**:
  - Priority-based sorting
  - Configurable concurrency control (5 concurrent emails)
  - Automatic retry with exponential backoff
  - Queue statistics and monitoring

### 3. Personalization Engine
- **Purpose**: Dynamically customize email content for each recipient
- **Capabilities**:
  - Multi-template support (Welcome, Promotional, Newsletter)
  - Variable substitution ({{firstName}}, {{email}}, etc.)
  - Template registration and retrieval
  - Dynamic variable management

### 4. Domain & IP Rotation
- **Purpose**: Maintain sender reputation by rotating infrastructure
- **Strategies**:
  - Round-robin domain rotation
  - Round-robin IP rotation
  - Load-balanced distribution
  - Usage tracking per domain/IP
  - Automatic recovery mode

### 5. Bounce & Complaint Handler
- **Purpose**: Track delivery issues and manage sender reputation
- **Tracking**:
  - Hard bounces (permanent failures)
  - Soft bounces (temporary issues with threshold)
  - Complaint/spam reports
  - Unsubscribe requests
  - Auto-escalation to blacklist

### 6. Reputation Manager
- **Purpose**: Monitor and maintain sender reputation score
- **Metrics**:
  - Delivery rate
  - Bounce rate
  - Complaint rate
  - Unsubscribe rate
  - Engagement tracking
  - Score range: 0-100 (start at 100)

## Data Flow

```
User provides CSV
    ↓
CSV Processor validates & enriches data
    ↓
Personalization Engine prepares emails
    ↓
Domain/IP Rotation assigns infrastructure
    ↓
Email Queue Manager prioritizes & queues
    ↓
Email Transporter sends via SMTP
    ↓
Feedback Handler processes bounces/complaints
    ↓
Reputation Manager updates score & recommendations
```

## Scalability Features

- **Concurrent Processing**: 5 emails sent simultaneously
- **Queue-Based Architecture**: Decouples sending from feedback
- **Async Processing**: Non-blocking email delivery
- **Automatic Retry**: Soft bounces retried up to 3 times
- **Load Distribution**: Domains and IPs balanced by usage

## Reputation Management

### Scoring System
- **Starting Score**: 100
- **Penalties**:
  - Hard Bounce: -5
  - Soft Bounce: -1
  - Complaint: -10
  - Unsubscribe: -2
- **Rewards**:
  - Delivery: +1
  - Open: +0.5
  - Click: +1

### Status Levels
- **Excellent**: 80-100
- **Good**: 60-79
- **Fair**: 40-59
- **Poor**: 0-39

### Alerts
- **Warning**: Score below 70
- **Critical**: Score below 50

## Templates

### 1. Welcome Email
Subject: Welcome {{firstName}}! Excited to have you on board
- Personalized greeting
- Account confirmation
- Company association
- Support information

### 2. Promotional Email
Subject: Special Offer for {{firstName}}: {{discount}}% Off
- Personalized discount offer
- Product information
- Expiry date
- Call-to-action

### 3. Newsletter Email
Subject: {{monthName}} Newsletter - Latest Updates
- Company-specific content
- Monthly highlights
- Engagement focused

## Error Handling & Recovery

1. **Soft Bounce Strategy**:
   - Retry up to 3 times before hard bounce
   - Gradual reputation impact (-1 per attempt)

2. **Hard Bounce Handling**:
   - Immediate blacklist
   - Significant reputation penalty (-5)
   - Prevent future sends

3. **Complaint Handling**:
   - Immediate blacklist
   - Critical reputation penalty (-10)
   - Automatic investigation trigger

4. **Recovery Modes**:
   - Rotate infrastructure when reputation drops
   - Pause campaigns at critical levels
   - Reset soft bounces for recovery

## Implementation Stack

- **Language**: Node.js (JavaScript)
- **Dependencies**:
  - express: Web framework
  - nodemailer: Email transport
  - csv-parser: CSV processing
  - uuid: Unique ID generation

## Deployment Considerations

1. **SMTP Configuration**: Configure real SMTP servers
2. **Blacklist Import/Export**: Integrate with external lists
3. **Webhook Integration**: Connect bounce/complaint feedback
4. **Monitoring**: Log to external services
5. **Compliance**: Implement GDPR/CAN-SPAM checks
6. **Rate Limiting**: Respect ISP throttling

## Future Enhancements

- [ ] Database persistence for metrics
- [ ] API endpoint for campaign management
- [ ] Real-time dashboard
- [ ] Machine learning for optimal sending times
- [ ] A/B testing framework
- [ ] Seed list validation
- [ ] Content spam checking
- [ ] ISP-specific handling (Gmail, Outlook, etc.)
- [ ] Authentication (DKIM, SPF, DMARC)
