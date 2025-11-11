"use strict"

const express = require('express');
const catalyst = require('zcatalyst-sdk-node');

const app = express();
app.use(express.json());

app.all("/", (req, res) => {
	res.status(200).json({
		success: true,
		message: "API is Running🛩️"
	});
});

app.use((req, res) => {
	res.status(404).json({
		error: "The requested resource does not exist on this server.",
		path: req.originalUrl
	});
});

module.exports = app;
