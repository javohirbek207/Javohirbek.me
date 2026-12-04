import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { config } from '../config.js';

const dbDir = config.dataPath;
const dbFile = path.join(dbDir, 'focusai_store.json');

// Initial default schema
const defaultData = {
  users: [],
  focus_sessions: [],
  habits: [],
  habit_logs: [],
  goals: [],
  goal_milestones: [],
  journal_entries: [],
  chat_conversations: [],
  chat_messages: [],
  study_logs: []
};

class Database {
  constructor() {
    this.data = { ...defaultData };
    this.init();
  }

  init() {
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    if (fs.existsSync(dbFile)) {
      try {
        const raw = fs.readFileSync(dbFile, 'utf8');
        this.data = { ...defaultData, ...JSON.parse(raw) };
      } catch (err) {
        console.error('Error reading database file, resetting to empty schema:', err);
        this.save();
      }
    } else {
      this.save();
    }
  }

  save() {
    try {
      const tmpFile = `${dbFile}.tmp`;
      fs.writeFileSync(tmpFile, JSON.stringify(this.data, null, 2), 'utf8');
      fs.renameSync(tmpFile, dbFile);
    } catch (err) {
      console.error('Failed to persist database:', err);
    }
  }

  generateId(prefix = '') {
    return (prefix ? prefix + '_' : '') + crypto.randomUUID();
  }

  // Generic collection operations
  find(table, predicate = () => true) {
    return (this.data[table] || []).filter(predicate);
  }

  findOne(table, predicate) {
    return (this.data[table] || []).find(predicate) || null;
  }

  findById(table, id) {
    return (this.data[table] || []).find(item => item.id === id) || null;
  }

  insert(table, item) {
    if (!this.data[table]) {
      this.data[table] = [];
    }
    const record = {
      id: item.id || this.generateId(table.slice(0, 3)),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...item
    };
    this.data[table].push(record);
    this.save();
    return record;
  }

  update(table, id, updates) {
    const list = this.data[table] || [];
    const index = list.findIndex(item => item.id === id);
    if (index === -1) return null;
    list[index] = {
      ...list[index],
      ...updates,
      updated_at: new Date().toISOString()
    };
    this.save();
    return list[index];
  }

  delete(table, id) {
    const list = this.data[table] || [];
    const index = list.findIndex(item => item.id === id);
    if (index === -1) return false;
    list.splice(index, 1);
    this.save();
    return true;
  }

  deleteWhere(table, predicate) {
    const beforeCount = (this.data[table] || []).length;
    this.data[table] = (this.data[table] || []).filter(item => !predicate(item));
    if (this.data[table].length !== beforeCount) {
      this.save();
      return true;
    }
    return false;
  }
}

export const db = new Database();
