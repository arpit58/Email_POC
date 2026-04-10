/**
 * Personalization Engine
 * Personalizes email content based on recipient data
 */

class PersonalizationEngine {
  constructor() {
    this.templates = new Map();
    this.variables = new Map();
  }

  /**
   * Register an email template
   */
  registerTemplate(name, template) {
    this.templates.set(name, template);
    console.log(`[PERSONALIZATION] Template registered: ${name}`);
  }

  /**
   * Get template by name
   */
  getTemplate(name) {
    return this.templates.get(name);
  }

  /**
   * Personalize template with recipient data
   */
  personalize(templateName, recipientData) {
    const template = this.getTemplate(templateName);
    
    if (!template) {
      throw new Error(`Template not found: ${templateName}`);
    }

    let personalized = template;

    // Replace variables with recipient data
    for (const [key, value] of Object.entries(recipientData)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      personalized = personalized.replace(regex, value || '');
    }

    // Replace any remaining variables with empty string
    personalized = personalized.replace(/{{[\w]+}}/g, '');

    return personalized;
  }

  /**
   * Create personalized email
   */
  createPersonalizedEmail(emailData, templateName) {
    const subject = this.personalize(templateName + '_subject', emailData);
    const body = this.personalize(templateName + '_body', emailData);

    return {
      to: emailData.email,
      subject: subject,
      body: body,
      html: `<p>${body.replace(/\n/g, '<br>')}</p>`
    };
  }

  /**
   * Set dynamic variables
   */
  setVariable(key, value) {
    this.variables.set(key, value);
  }

  /**
   * Get dynamic variable
   */
  getVariable(key) {
    return this.variables.get(key);
  }

  /**
   * Get all templates
   */
  getAllTemplates() {
    return Array.from(this.templates.keys());
  }
}

module.exports = PersonalizationEngine;
