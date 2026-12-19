import initSqlJs, { Database } from 'sql.js';
import { db as firestoreDb } from './firebase';
import { doc, setDoc } from 'firebase/firestore';
import { PlatformHealthMonitor } from './healthMonitor';

export interface Lead {
  id: string;
  name: string;
  title: string;
  companyName: string;
  industry: string;
  email: string;
  phone: string;
  status: string;
  aiOpportunityScore: number;
  linkedinUrl: string;
  isEnrolled: boolean | number; // Support boolean/number representation
  campaignStatus: string;
  country: string;
  city: string;
  lastContactDate?: string;
  nextAction?: string;
  priority: string;
  revenuePotential: number;
  notes?: string;
  emailVerificationStatus?: string;
  emailVerificationConfidence?: number;
  latitude?: number;
  longitude?: number;
}

export class OfflineDataManager {
  private static sqliteDb: Database | null = null;
  private static isInitialized = false;
  private static LOCAL_STORAGE_KEY = 'leadttiva_sqlite_db_binary';

  /**
   * Initializes the WASM-based SQLite Database.
   * Loads the WASM from sql.js CDN and loads saved state if available.
   */
  public static async init(): Promise<void> {
    if (this.isInitialized) return;

    try {
      console.log('Initializing WASM-based SQLite database driver...');
      
      // Initialize sql.js using CDN-hosted WASM binary
      const SQL = await initSqlJs({
        locateFile: (file) => `https://sql.js.org/dist/${file}`
      });

      // Attempt to load existing serialized database from local storage
      const savedDbBase64 = localStorage.getItem(this.LOCAL_STORAGE_KEY);
      if (savedDbBase64) {
        try {
          const binaryString = window.atob(savedDbBase64);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          this.sqliteDb = new SQL.Database(bytes);
          console.log('Successfully restored SQLite database from local persistent storage binary.');
        } catch (restoreErr) {
          console.warn('Failed to restore serialized SQLite, creating a fresh instance:', restoreErr);
          this.sqliteDb = new SQL.Database();
        }
      } else {
        this.sqliteDb = new SQL.Database();
        console.log('Created fresh in-memory SQLite database instance.');
      }

      // Ensure leads table schema exists
      this.createSchema();
      this.isInitialized = true;
    } catch (err) {
      console.warn('Failed to initialize WASM SQLite database driver, falling back to clean localStorage replication layer:', err);
      this.sqliteDb = null;
      this.isInitialized = true;
    }
  }

  /**
   * Creates the required SQLite table schema
   */
  private static createSchema() {
    if (!this.sqliteDb) return;
    
    this.sqliteDb.run(`
      CREATE TABLE IF NOT EXISTS leads (
        id TEXT PRIMARY KEY,
        name TEXT,
        title TEXT,
        companyName TEXT,
        industry TEXT,
        email TEXT,
        phone TEXT,
        status TEXT,
        aiOpportunityScore INTEGER,
        linkedinUrl TEXT,
        isEnrolled INTEGER,
        campaignStatus TEXT,
        country TEXT,
        city TEXT,
        lastContactDate TEXT,
        nextAction TEXT,
        priority TEXT,
        revenuePotential REAL,
        notes TEXT,
        emailVerificationStatus TEXT,
        emailVerificationConfidence REAL,
        latitude REAL,
        longitude REAL,
        lastSyncedAt TEXT
      )
    `);
    
    this.persistToLocalStorage();
  }

  /**
   * Serializes and persists the SQLite binary state to localStorage.
   */
  private static persistToLocalStorage() {
    if (!this.sqliteDb) return;
    
    try {
      const binaryArray = this.sqliteDb.export();
      let binaryString = '';
      const len = binaryArray.byteLength;
      // Convert in blocks to avoid stack overflow with String.fromCharCode.apply
      const chunkSize = 8192;
      for (let i = 0; i < len; i += chunkSize) {
        const chunk = binaryArray.subarray(i, i + chunkSize);
        binaryString += String.fromCharCode.apply(null, chunk as any);
      }
      
      const base64 = window.btoa(binaryString);
      localStorage.setItem(this.LOCAL_STORAGE_KEY, base64);
    } catch (err) {
      console.error('Error persisting SQLite database binary state:', err);
    }
  }

  /**
   * Query all leads from SQLite using standard SQL SELECT.
   */
  public static getLeads(): Lead[] {
    if (!this.sqliteDb) {
      console.warn('SQLite database not initialized, returning leads from localStorage fallback.');
      const fallbackStr = localStorage.getItem('leadttiva_sqlite_fallback_leads');
      if (fallbackStr) {
        try {
          return JSON.parse(fallbackStr);
        } catch (e) {
          console.error('Failed to parse fallback leads:', e);
          return [];
        }
      }
      return [];
    }

    try {
      const stmt = this.sqliteDb.prepare('SELECT * FROM leads');
      const results: Lead[] = [];
      
      while (stmt.step()) {
        const row = stmt.getAsObject() as any;
        results.push({
          id: row.id,
          name: row.name || '',
          title: row.title || '',
          companyName: row.companyName || '',
          industry: row.industry || '',
          email: row.email || '',
          phone: row.phone || '',
          status: row.status || '',
          aiOpportunityScore: row.aiOpportunityScore || 0,
          linkedinUrl: row.linkedinUrl || '',
          isEnrolled: row.isEnrolled === 1,
          campaignStatus: row.campaignStatus || '',
          country: row.country || '',
          city: row.city || '',
          lastContactDate: row.lastContactDate || undefined,
          nextAction: row.nextAction || undefined,
          priority: row.priority || 'Medium',
          revenuePotential: row.revenuePotential || 0,
          notes: row.notes || undefined,
          emailVerificationStatus: row.emailVerificationStatus || undefined,
          emailVerificationConfidence: row.emailVerificationConfidence || undefined,
          latitude: row.latitude || undefined,
          longitude: row.longitude || undefined,
        });
      }
      
      stmt.free();
      return results;
    } catch (err) {
      console.error('SQL query execution failed:', err);
      return [];
    }
  }

  /**
   * Save (Insert/Update) a single lead in the SQLite database.
   */
  public static saveLead(lead: Lead): void {
    if (!this.sqliteDb) {
      console.warn('SQLite database not initialized, saving lead to localStorage fallback.');
      const leads = this.getLeads();
      const existingIdx = leads.findIndex(l => l.id === lead.id);
      if (existingIdx > -1) {
        leads[existingIdx] = lead;
      } else {
        leads.push(lead);
      }
      localStorage.setItem('leadttiva_sqlite_fallback_leads', JSON.stringify(leads));
      return;
    }

    try {
      this.sqliteDb.run(
        `INSERT OR REPLACE INTO leads (
          id, name, title, companyName, industry, email, phone, status, 
          aiOpportunityScore, linkedinUrl, isEnrolled, campaignStatus, 
          country, city, lastContactDate, nextAction, priority, 
          revenuePotential, notes, emailVerificationStatus, 
          emailVerificationConfidence, latitude, longitude, lastSyncedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          lead.id,
          lead.name || '',
          lead.title || '',
          lead.companyName || '',
          lead.industry || '',
          lead.email || '',
          lead.phone || '',
          lead.status || '',
          lead.aiOpportunityScore || 0,
          lead.linkedinUrl || '',
          lead.isEnrolled ? 1 : 0,
          lead.campaignStatus || '',
          lead.country || '',
          lead.city || '',
          lead.lastContactDate || '',
          lead.nextAction || '',
          lead.priority || 'Medium',
          lead.revenuePotential || 0,
          lead.notes || '',
          lead.emailVerificationStatus || '',
          lead.emailVerificationConfidence || 0,
          lead.latitude || 0,
          lead.longitude || 0,
          new Date().toISOString()
        ]
      );

      this.persistToLocalStorage();
      console.log(`Saved lead ${lead.id} (${lead.name}) into persistent SQLite storage.`);
    } catch (err) {
      console.error('Failed to write lead to SQLite table:', err);
    }
  }

  /**
   * Delete a lead from SQLite.
   */
  public static deleteLead(id: string): void {
    if (!this.sqliteDb) {
      console.warn('SQLite database not initialized, deleting lead from localStorage fallback.');
      const leads = this.getLeads();
      const filtered = leads.filter(l => l.id !== id);
      localStorage.setItem('leadttiva_sqlite_fallback_leads', JSON.stringify(filtered));
      return;
    }

    try {
      this.sqliteDb.run('DELETE FROM leads WHERE id = ?', [id]);
      this.persistToLocalStorage();
      console.log(`Deleted lead ${id} from persistent SQLite storage.`);
    } catch (err) {
      console.error('Failed to delete lead from SQLite table:', err);
    }
  }

  /**
   * Seeds the local SQLite database from a list of leads (e.g. from server or Firestore)
   */
  public static seedLeads(leads: Lead[]): void {
    if (!this.sqliteDb) {
      console.warn('SQLite database not initialized, seeding leads to localStorage fallback.');
      const existingLeads = this.getLeads();
      const leadMap = new Map(existingLeads.map(l => [l.id, l]));
      leads.forEach(l => leadMap.set(l.id, l));
      localStorage.setItem('leadttiva_sqlite_fallback_leads', JSON.stringify(Array.from(leadMap.values())));
      return;
    }

    try {
      this.sqliteDb.run('BEGIN TRANSACTION');
      leads.forEach(lead => {
        this.sqliteDb!.run(
          `INSERT OR REPLACE INTO leads (
            id, name, title, companyName, industry, email, phone, status, 
            aiOpportunityScore, linkedinUrl, isEnrolled, campaignStatus, 
            country, city, lastContactDate, nextAction, priority, 
            revenuePotential, notes, emailVerificationStatus, 
            emailVerificationConfidence, latitude, longitude
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            lead.id,
            lead.name || '',
            lead.title || '',
            lead.companyName || '',
            lead.industry || '',
            lead.email || '',
            lead.phone || '',
            lead.status || '',
            lead.aiOpportunityScore || 0,
            lead.linkedinUrl || '',
            lead.isEnrolled ? 1 : 0,
            lead.campaignStatus || '',
            lead.country || '',
            lead.city || '',
            lead.lastContactDate || '',
            lead.nextAction || '',
            lead.priority || 'Medium',
            lead.revenuePotential || 0,
            lead.notes || '',
            lead.emailVerificationStatus || '',
            lead.emailVerificationConfidence || 0,
            lead.latitude || 0,
            lead.longitude || 0
          ]
        );
      });
      this.sqliteDb.run('COMMIT');
      this.persistToLocalStorage();
      console.log(`Successfully seeded ${leads.length} leads into local SQLite database.`);
    } catch (err) {
      console.error('Failed to seed SQLite database:', err);
      try {
        this.sqliteDb.run('ROLLBACK');
      } catch (e) {}
    }
  }

  /**
   * Handles seamless synchronisation between Firestore and SQLite when connection is restored.
   */
  public static async syncWithFirestore(userId: string): Promise<void> {
    const health = PlatformHealthMonitor.getStatus();
    if (!health.isOnline || !userId) {
      console.log('System is currently offline or unauthenticated. Postponing cloud synchronization.');
      return;
    }

    try {
      console.log('Initiating bilateral SQLite-to-Cloud Firestore synchronization...');
      const localLeads = this.getLeads();
      
      if (localLeads.length > 0) {
        // Write entire sqlite leads log to user_profiles doc
        const docRef = doc(firestoreDb, 'user_profiles', userId);
        await setDoc(docRef, {
          leads: localLeads,
          updatedAt: new Date().toISOString()
        }, { merge: true });
        
        console.log(`Successfully synced ${localLeads.length} SQLite fallback leads to Cloud Firestore.`);
      }
    } catch (err) {
      console.error('Bilateral synchronization between SQLite and Firestore failed:', err);
    }
  }
}
