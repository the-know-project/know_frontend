import { httpClient } from './http-client';

interface CookieTestResult {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}

interface LoginTestCredentials {
  email: string;
  password: string;
}

class CookieTestUtils {

  /**
   * Test the debug endpoint to verify cookie and CORS setup
   */
  async testDebugEndpoint(): Promise<CookieTestResult> {
    try {
      await httpClient.get('/api/auth/debug/cookies');

      return {
        success: true,
        message: 'Debug endpoint working correctly',
      };
    } catch {
      return {
        success: false,
        message: 'Debug endpoint failed',
        error: 'Request failed'
      };
    }
  }

  /**
   * Test login with cookie handling
   */
  async testLogin(credentials: LoginTestCredentials): Promise<CookieTestResult> {
    try {
      const response = await httpClient.post('/api/auth/login', credentials);

      if (response.data.data?.accessToken) {
        // Check if cookies were set by trying to access them
        const cookieCheck = this.checkCookies();

        return {
          success: true,
          message: 'Login successful',
          data: {
            cookiesAvailable: cookieCheck.available,
            cookieCount: cookieCheck.count
          }
        };
      } else {
        return {
          success: false,
          message: 'Login failed - no access token received',
          error: 'No access token in response'
        };
      }
    } catch {
      return {
        success: false,
        message: 'Login test failed',
        error: 'Request failed'
      };
    }
  }

  /**
   * Test refresh token functionality
   */
  async testRefreshToken(): Promise<CookieTestResult> {
    try {
      const response = await httpClient.post('/api/auth/refreshToken', {});

      if (response.data.data?.accessToken) {
        return {
          success: true,
          message: 'Refresh token successful'
        };
      } else {
        return {
          success: false,
          message: 'Refresh token failed - no access token received',
          error: 'No access token in refresh response'
        };
      }
    } catch {
      return {
        success: false,
        message: 'Refresh token test failed',
        error: 'Request failed'
      };
    }
  }

  /**
   * Check browser cookies (limited by same-origin policy)
   */
  private checkCookies(): { available: boolean; count: number } {
    if (typeof document === 'undefined') {
      return { available: false, count: 0 };
    }

    const cookies = document.cookie;
    const cookieArray = cookies.split(';').filter(cookie => cookie.trim().length > 0);

    return {
      available: cookies.length > 0,
      count: cookieArray.length
    };
  }

  /**
   * Get browser information for debugging
   */
  getBrowserInfo(): any {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return { environment: 'server-side' };
    }

    return {
      userAgent: navigator.userAgent,
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine,
      language: navigator.language,
      platform: navigator.platform,
      protocol: window.location.protocol
    };
  }

  /**
   * Check if browser supports partitioned cookies
   */
  supportsPartitionedCookies(): boolean {
    // Basic check for Chromium-based browsers that support partitioned cookies
    const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '';

    // Chrome 118+, Edge 118+
    const chromeMatch = userAgent.match(/Chrome\/(\d+)/);
    const edgeMatch = userAgent.match(/Edg\/(\d+)/);

    if (chromeMatch) {
      return parseInt(chromeMatch[1]) >= 118;
    }

    if (edgeMatch) {
      return parseInt(edgeMatch[1]) >= 118;
    }

    // Safari 16.4+ (approximate check)
    const safariMatch = userAgent.match(/Version\/(\d+\.\d+).*Safari/);
    if (safariMatch) {
      const version = parseFloat(safariMatch[1]);
      return version >= 16.4;
    }

    // Firefox (experimental support, assume recent versions)
    if (userAgent.includes('Firefox')) {
      const firefoxMatch = userAgent.match(/Firefox\/(\d+)/);
      if (firefoxMatch) {
        return parseInt(firefoxMatch[1]) >= 120; // Approximate
      }
    }

    return false; // Unknown or unsupported
  }

  /**
   * Run comprehensive cookie and CORS tests
   */
  async runComprehensiveTest(credentials?: LoginTestCredentials): Promise<{
    summary: {
      debugEndpoint: boolean;
      login: boolean;
      refreshToken: boolean;
      browserSupport: boolean;
    };
    details: {
      debugResult: CookieTestResult;
      loginResult?: CookieTestResult;
      refreshResult?: CookieTestResult;
      browserInfo: any;
      recommendations: string[];
    };
  }> {
    const browserInfo = this.getBrowserInfo();
    const supportsPartitioned = this.supportsPartitionedCookies();

    // Test debug endpoint
    const debugResult = await this.testDebugEndpoint();

    let loginResult: CookieTestResult | undefined;
    let refreshResult: CookieTestResult | undefined;

    // Test login if credentials provided
    if (credentials) {
      loginResult = await this.testLogin(credentials);

      // Test refresh token if login was successful
      if (loginResult.success) {
        refreshResult = await this.testRefreshToken();
      }
    }

    // Generate recommendations
    const recommendations: string[] = [];

    if (!debugResult.success) {
      recommendations.push('Fix debug endpoint connectivity and CORS configuration');
    }

    if (!supportsPartitioned) {
      recommendations.push('Update browser to version that supports partitioned cookies (Chrome 118+, Edge 118+, Safari 16.4+)');
    }

    if (loginResult && !loginResult.success) {
      recommendations.push('Check login credentials and endpoint connectivity');
    }

    if (refreshResult && !refreshResult.success) {
      recommendations.push('Verify refresh token cookie is being set correctly during login');
    }

    if (
      browserInfo.protocol === 'http:' &&
      typeof window !== 'undefined' &&
      window.location.hostname === 'localhost'
    ) {
      recommendations.push('Consider testing with HTTPS for production-like cookie behavior');
    }

    if (recommendations.length === 0) {
      recommendations.push('All tests passed! Cookie and CORS configuration is working correctly.');
    }

    // Summary
    const summary = {
      debugEndpoint: debugResult.success,
      login: loginResult?.success ?? false,
      refreshToken: refreshResult?.success ?? false,
      browserSupport: supportsPartitioned
    };


    return {
      summary,
      details: {
        debugResult,
        loginResult,
        refreshResult,
        browserInfo,
        recommendations
      }
    };
  }
}

// Export singleton instance
export const cookieTestUtils = new CookieTestUtils();

// Export types
export type { CookieTestResult, LoginTestCredentials };

// Helper function for quick testing in console
export const quickTest = async (credentials?: LoginTestCredentials) => {
  return cookieTestUtils.runComprehensiveTest(credentials);
};

// Example usage:
/*
// Test without login
import { quickTest } from '@/lib/test-cookies';
quickTest();

// Test with login
quickTest({
  email: 'your-test@email.com',
  password: 'your-password'
});

// Or use the individual methods
import { cookieTestUtils } from '@/lib/test-cookies';
await cookieTestUtils.testDebugEndpoint();
await cookieTestUtils.testLogin({ email: 'test@example.com', password: 'password' });
await cookieTestUtils.testRefreshToken();
*/
