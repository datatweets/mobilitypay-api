const request = require('supertest');
const { createApp } = require('../src/app');
const { createDb } = require('../src/db');
const { seed } = require('../src/seed');

// Fresh in-memory database with synthetic seed data for every test file.
function setup() {
  const db = createDb(':memory:');
  seed(db);
  const app = createApp(db);
  return { db, app, request: request(app) };
}

// Seed users: 1 = Aisha (gold, wallet 1), 2 = Ben (silver, wallet 2), 3 = Chen (no tier, wallet 3)
module.exports = { setup };
