/**
 * CSV Processor
 * Reads and processes CSV files for email campaigns
 */

const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class CSVProcessor {
  constructor() {
    this.records = [];
    this.headers = [];
  }

  /**
   * Parse CSV file manually (simple alternative to csv-parser)
   */
  async processFile(filePath) {
    return new Promise((resolve, reject) => {
      try {
        if (!fs.existsSync(filePath)) {
          reject(new Error(`File not found: ${filePath}`));
          return;
        }

        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const lines = fileContent.split('\n').filter(line => line.trim());

        if (lines.length < 2) {
          reject(new Error('CSV file must have headers and at least one data row'));
          return;
        }

        // Parse headers
        this.headers = this.parseCSVLine(lines[0]);
        console.log(`[CSV] Headers found: ${this.headers.join(', ')}`);

        // Parse data rows
        this.records = [];
        for (let i = 1; i < lines.length; i++) {
          const values = this.parseCSVLine(lines[i]);
          
          if (values.length === this.headers.length) {
            const record = {};
            this.headers.forEach((header, index) => {
              record[header] = values[index];
            });
            
            // Add unique ID
            record.id = uuidv4();
            this.records.push(record);
          }
        }

        console.log(`[CSV] Processed ${this.records.length} records from ${filePath}`);
        resolve(this.records);
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Parse CSV line (simple implementation handling quoted fields)
   */
  parseCSVLine(line) {
    const result = [];
    let current = '';
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        insideQuotes = !insideQuotes;
      } else if (char === ',' && !insideQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current.trim());
    return result;
  }

  /**
   * Validate CSV records
   */
  validateRecords() {
    const validation = {
      valid: [],
      invalid: [],
      missingEmail: [],
      duplicateEmail: []
    };

    const emailSet = new Set();

    this.records.forEach((record, index) => {
      if (!record.email) {
        validation.missingEmail.push({ index, record });
      } else if (!this.isValidEmail(record.email)) {
        validation.invalid.push({ index, record, reason: 'Invalid email format' });
      } else if (emailSet.has(record.email)) {
        validation.duplicateEmail.push({ index, record });
      } else {
        emailSet.add(record.email);
        validation.valid.push(record);
      }
    });

    console.log(`[CSV] Validation: ${validation.valid.length} valid, ${validation.invalid.length} invalid, ${validation.duplicateEmail.length} duplicates, ${validation.missingEmail.length} missing email`);

    return validation;
  }

  /**
   * Validate email format
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Get records
   */
  getRecords() {
    return this.records;
  }

  /**
   * Get records count
   */
  getCount() {
    return this.records.length;
  }

  /**
   * Get specific columns
   */
  getColumn(columnName) {
    return this.records.map(record => record[columnName]);
  }

  /**
   * Filter records
   */
  filter(predicate) {
    return this.records.filter(predicate);
  }

  /**
   * Clear records
   */
  clear() {
    this.records = [];
    this.headers = [];
  }
}

module.exports = CSVProcessor;
