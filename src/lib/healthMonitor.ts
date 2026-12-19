import { doc, getDocFromServer } from 'firebase/firestore';
import { db } from './firebase';

export interface HealthStatus {
  isOnline: boolean;
  latencyMs: number;
  mode: 'cloud-sync' | 'offline-fallback' | 'degraded-latency';
  lastChecked: string;
  errorMessage?: string;
}

/**
 * Platform health monitor that tracks connection status and latency to Firestore.
 */
export class PlatformHealthMonitor {
  private static LATENCY_THRESHOLD_MS = 1500; // 1.5 seconds threshold
  private static PING_INTERVAL_MS = 10000; // ping every 10s
  private static listeners: ((status: HealthStatus) => void)[] = [];
  private static currentStatus: HealthStatus = {
    isOnline: true,
    latencyMs: 0,
    mode: 'cloud-sync',
    lastChecked: new Date().toISOString()
  };
  private static intervalId: any = null;

  /**
   * Add a listener for connection health state changes
   */
  public static subscribe(listener: (status: HealthStatus) => void) {
    this.listeners.push(listener);
    // Call immediately with current status
    listener(this.currentStatus);
    
    // Start background polling if not already started
    if (!this.intervalId) {
      this.startMonitoring();
    }

    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
      if (this.listeners.length === 0 && this.intervalId) {
        clearInterval(this.intervalId);
        this.intervalId = null;
      }
    };
  }

  /**
   * Triggers a manual health test immediately and returns the status
   */
  public static async checkHealth(): Promise<HealthStatus> {
    const startTime = performance.now();
    let isOnline = false;
    let latencyMs = 9999;
    let mode: 'cloud-sync' | 'offline-fallback' | 'degraded-latency' = 'offline-fallback';
    let errorMessage: string | undefined;

    try {
      // 1. Try to read from Firestore (to check real-time Cloud Sync)
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Firestore connection timed out')), 2000)
      );

      // Perform a server-only read check to verify live cloud access (bypassing local offline cache)
      const testDocRef = doc(db, 'app_stores', 'health_ping_doc_v1');
      const pingPromise = getDocFromServer(testDocRef);

      await Promise.race([pingPromise, timeoutPromise]);
      
      const endTime = performance.now();
      latencyMs = Math.round(endTime - startTime);
      isOnline = true;
      
      if (latencyMs > this.LATENCY_THRESHOLD_MS) {
        mode = 'degraded-latency';
      } else {
        mode = 'cloud-sync';
      }
    } catch (err: any) {
      // 2. Fallback to Express container health check. If container is alive, the app is ONLINE using server-side local storage replication!
      try {
        const fetchTimeout = new Promise<Response>((_, reject) =>
          setTimeout(() => reject(new Error('Container connection timed out')), 2000)
        );
        const fetchPromise = fetch('/api/monitoring/health');
        const response = await Promise.race([fetchPromise, fetchTimeout]);

        if (response.ok) {
          const healthData = await response.json();
          const endTime = performance.now();
          latencyMs = Math.round(endTime - startTime);
          
          if (healthData && healthData.simulatedOutages && healthData.simulatedOutages.network) {
            isOnline = false;
            mode = 'offline-fallback';
            errorMessage = 'Simulated network outage activated via Admin Console';
          } else {
            isOnline = true;
            mode = latencyMs > this.LATENCY_THRESHOLD_MS ? 'degraded-latency' : 'cloud-sync';
          }
        } else {
          throw new Error('Express container returned non-200 status');
        }
      } catch (fallbackErr: any) {
        isOnline = false;
        mode = 'offline-fallback';
        errorMessage = fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr);
        console.warn('Firestore and container connectivity check failed. Reverting to Offline Mode:', errorMessage);
      }
    }

    const status: HealthStatus = {
      isOnline,
      latencyMs,
      mode,
      lastChecked: new Date().toISOString(),
      errorMessage
    };

    this.currentStatus = status;
    this.notifyListeners();
    return status;
  }

  private static startMonitoring() {
    // Run initial check
    this.checkHealth().catch(err => console.error('Initial health check failed:', err));
    
    // Set up recurring check
    this.intervalId = setInterval(() => {
      this.checkHealth().catch(err => console.error('Background health check failed:', err));
    }, this.PING_INTERVAL_MS);
  }

  private static notifyListeners() {
    this.listeners.forEach(listener => {
      try {
        listener(this.currentStatus);
      } catch (err) {
        console.error('Error in health subscription listener:', err);
      }
    });
  }

  public static getStatus(): HealthStatus {
    return this.currentStatus;
  }
}
