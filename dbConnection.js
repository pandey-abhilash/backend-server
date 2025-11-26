const { MongoClient } = require('mongodb');

/**
 * Simple MongoDB client helper using the official Node.js driver.
 * Usage:
 *   const dbClient = require('./dbConnection');
 *   await dbClient.connectDB();
 *   const db = dbClient.getDB();
 *   // use db.collection('...') ...
 *   await dbClient.closeDB();
 *
 * It reads MONGODB_URI and MONGODB_DB from env, with sensible defaults.
 */

const DEFAULT_URI = 'mongodb://127.0.0.1:27017';
const DEFAULT_DB = 'online-buy';

let _client = null;
let _db = null;

async function connectDB(uri, dbName) {
	const mongoURI = uri || process.env.MONGODB_URI || DEFAULT_URI;
	const databaseName = dbName || process.env.MONGODB_DB || DEFAULT_DB;

	if (_client && _client.topology && _db) {
		// already connected
		return { client: _client, db: _db };
	}

	_client = new MongoClient(mongoURI, { connectTimeoutMS: 10000 });

	try {
		await _client.connect();
		_db = _client.db(databaseName);
		console.log(`MongoDB connected -> ${mongoURI}/${databaseName}`);
		return { client: _client, db: _db };
	} catch (err) {
		// reset on failure
		_client = null;
		_db = null;
		console.error('Failed to connect to MongoDB:', err);
		throw err;
	}
}

function getDB() {
	if (!_db) throw new Error('Database not connected. Call connectDB() first.');
	return _db;
}

async function closeDB() {
	if (_client) {
		try {
			await _client.close();
			console.log('MongoDB connection closed');
		} finally {
			_client = null;
			_db = null;
		}
	}
}

module.exports = {
	connectDB,
	getDB,
	closeDB,
	// expose MongoClient for advanced usage/tests
	MongoClient,
};
