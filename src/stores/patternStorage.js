import { openDB } from 'idb'

const DB_NAME = 'music-synth-db'
const DB_VERSION = 1
const STORE_NAME = 'patterns'

// Initialize database
async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'name' })
      }
    },
  })
}

// Save pattern to IndexedDB
export async function savePattern(name, patternData) {
  try {
    const db = await getDB()
    const patternRecord = {
      name,
      pattern: patternData.pattern,
      bpm: patternData.bpm,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await db.put(STORE_NAME, patternRecord)
    console.log(`Pattern "${name}" saved successfully`)
    return true
  } catch (error) {
    console.error('Error saving pattern:', error)
    throw error
  }
}

// Load pattern from IndexedDB
export async function loadPattern(name) {
  try {
    const db = await getDB()
    const patternRecord = await db.get(STORE_NAME, name)
    if (!patternRecord) {
      throw new Error(`Pattern "${name}" not found`)
    }
    console.log(`Pattern "${name}" loaded successfully`)
    return {
      pattern: patternRecord.pattern,
      bpm: patternRecord.bpm,
      name: patternRecord.name,
    }
  } catch (error) {
    console.error('Error loading pattern:', error)
    throw error
  }
}

// List all saved patterns
export async function listPatterns() {
  try {
    const db = await getDB()
    const patterns = await db.getAll(STORE_NAME)
    return patterns.map((p) => ({
      name: p.name,
      bpm: p.bpm,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    }))
  } catch (error) {
    console.error('Error listing patterns:', error)
    throw error
  }
}

// Delete pattern from IndexedDB
export async function deletePattern(name) {
  try {
    const db = await getDB()
    await db.delete(STORE_NAME, name)
    console.log(`Pattern "${name}" deleted successfully`)
    return true
  } catch (error) {
    console.error('Error deleting pattern:', error)
    throw error
  }
}

