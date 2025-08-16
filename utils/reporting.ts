// utils/reporting.ts
import { TestInfo, TestStatus } from '@playwright/test';
import fs from 'fs';
import path from 'path';

/**
 * Custom reporting utilities
 */
export class Reporting {
  private static testResults: Array<{
    title: string;
    status: TestStatus;
    duration: number;
    error?: string;
    timestamp: string;
  }> = [];

  /**
   * Log the start of a test
   * @param testInfo - Playwright test info
   */
  static logTestStart(testInfo: TestInfo): void {
    console.log(`\n📋 Starting test: ${testInfo.title}`);
    console.log(`📅 ${new Date().toISOString()}`);
    console.log('-------------------------------------------');
  }

  /**
   * Log the end of a test
   * @param testInfo - Playwright test info
   * @param result - Playwright test result
   */
  static logTestEnd(testInfo: TestInfo): void {
    const duration = testInfo?.duration;
    const status: any = testInfo.status;
    const statusEmoji = this.getStatusEmoji(status);
    const error = testInfo.error?.message;

    console.log('-------------------------------------------');
    console.log(`${statusEmoji} Test ended: ${testInfo.title}`);
    console.log(`⏱️ Duration: ${duration}ms`);
    if (error) {
      console.log(`❌ Error: ${error}`);
    }
    console.log(`📅 ${new Date().toISOString()}`);

    // Store test result for summary report
    this.testResults.push({
      title: testInfo.title,
      status,
      duration,
      error,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Log a test step
   * @param message - Step message
   */
  static logStep(message: string): void {
    console.log(`🔹 ${message}`);
  }

  /**
   * Log test information
   * @param message - Info message
   */
  static logInfo(message: string): void {
    console.log(`ℹ️ ${message}`);
  }

  /**
   * Log a warning
   * @param message - Warning message
   */
  static logWarning(message: string): void {
    console.log(`⚠️ ${message}`);
  }

  /**
   * Log an error
   * @param message - Error message
   * @param error - Error object
   */
  static logError(message: string, error?: any): void {
    console.error(`❌ ${message}`);
    if (error) {
      console.error(error);
    }
  }

  /**
   * Generate a summary report of all test results
   * @param outputDir - Directory to output the report
   */
  static generateSummaryReport(outputDir: string): void {
    if (this.testResults.length === 0) {
      return;
    }

    // Ensure output directory exists
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Calculate statistics
    const total = this.testResults.length;
    const passed = this.testResults.filter(r => r.status === 'passed').length;
    const failed = this.testResults.filter(r => r.status === 'failed').length;
    const skipped = this.testResults.filter(r => r.status === 'skipped').length;
    const timedOut = this.testResults.filter(r => r.status === 'timedOut').length;
    const totalDuration = this.testResults.reduce((sum, r) => sum + r.duration, 0);

    // Create report content
    const reportContent = {
      summary: {
        total,
        passed,
        failed,
        skipped,
        timedOut,
        totalDuration,
        passRate: `${((passed / total) * 100).toFixed(2)}%`,
        timestamp: new Date().toISOString(),
      },
      results: this.testResults,
    };

    // Write report to file
    const reportPath = path.join(outputDir, `test-summary-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(reportContent, null, 2), 'utf8');

    // Log summary to console
    console.log('\n============= TEST SUMMARY =============');
    console.log(`Total Tests: ${total}`);
    console.log(`Passed: ${passed} (${((passed / total) * 100).toFixed(2)}%)`);
    console.log(`Failed: ${failed}`);
    console.log(`Skipped: ${skipped}`);
    console.log(`Timed Out: ${timedOut}`);
    console.log(`Total Duration: ${totalDuration}ms`);
    console.log(`Report saved to: ${reportPath}`);
    console.log('========================================\n');
  }

  /**
   * Get emoji for test status
   * @param status - Playwright test status
   * @returns Emoji representing the status
   */
  private static getStatusEmoji(status: TestStatus): string {
    switch (status) {
      case 'passed':
        return '✅';
      case 'failed':
        return '❌';
      case 'timedOut':
        return '⏱️';
      case 'skipped':
        return '⏭️';
      default:
        return '❓';
    }
  }
}