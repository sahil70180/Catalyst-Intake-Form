"use strict"
const express = require('express');
const catalyst = require('zcatalyst-sdk-node');
const axios = require("axios");
const FormData = require("form-data");
const { default: uploadToZoho } = require('./helpers');
const { default: getZohoAccessToken } = require('./helpers/getZohoAccessToken');


const app = express();

app.use(express.json({
	limit: '50mb'
}));

app.use(express.urlencoded({
	extended: true,
	limit: '50mb'
}));


app.all("/", (req, res) => {
	res.status(200).json({
		success: true,
		message: "API is Running🛩️"
	});
});

app.post("/upload-files", async (req, res) => {
	try {
		console.log('===============');
		if (req.body) {
			console.log("Received file keys:", Object.keys(req.body));
		}

		const REQUEST = req.body;


		if (!req.body) {
			res.status(500).json({
				success: false,
				error: "Empty/Null Body Found",
			});
		}

		// const token = await getZohoAccessToken();
		// console.log('===============');
		// console.log("TOKEN :", token)
		// console.log('================')

		// const TOKEN = {
		// 	success: true,
		// 	token: '1000.6fda182567b527c5485f215b680ecf9b.dd82ff7e26ef52ff080790c1b929543f'
		// }

		const uploadResults = [];
		const Diagnostic_files = [];
		const Insurance_Card_files = [];
		const IEP_files = [];
		const Signature_files = [];

		if (req.body?.all_files) {

			for (const [category, files] of Object.entries(req.body?.all_files)) {

				if (files && files.length > 0) {
					console.log(`Processing ${category}:`, files.length, "files");

					try {
						const result = await uploadToZoho(files, accessToken, category);
						const uploaded_data = result?.data;
						if (Array.isArray(result?.data)) {
							result?.data.forEach(element => {
								console.log('===============');
								console.log("Element", element);
								console.log('================')
								const file_id = element?.details?.id;
								const file_map = { "file_id": file_id };
								if (category === "Diagnostic Report") {
									Diagnostic_files.push(file_map)
								}
								else if (category === "IEP") {
									IEP_files.push(file_map);
								}
								else if (category == "Insurance Card Front") {
									Insurance_Card_files.push(file_map)
								}
								else if (category === "Signature") {
									Signature_files.push(file_map)
								}
							});
						}
						else {
							uploadResults.push({
								category,
								success: false,
								...uploaded_data
							});
						}

					} catch (error) {
						console.error(`Failed to upload files for ${category}:`, error.message);
						uploadResults.push({
							category,
							success: false,
							fileCount: files.length,
							error: error.message
						});
					}
				} else {
					console.log(`No files for ${category}`);
					uploadResults.push({
						category,
						success: true,
						fileCount: 0,
						message: "No files to upload"
					});
				}
			}


			console.log('===============');
			console.log("Upload Res : ", uploadResults);
			console.log('================')
		}

		const crmData = {
			child_Details: REQUEST?.child_Details,
			isSecondary_Insurance: REQUEST?.isSecondary_Insurance,
			isSecondary_Parent: REQUEST?.isSecondary_Parent,
			lead_source: REQUEST?.lead_source,
			primary_insurance: REQUEST?.primary_insurance,
			primary_parent: REQUEST?.primary_parent,
			service_locations: REQUEST?.service_locations
		}

		res.json({
			success: true,
			message: "File uploads processed",
			results: uploadResults
		});

	} catch (error) {
		console.error("Server error:", error);
		res.status(500).json({
			success: false,
			error: "Error Pushing Data to CRM",
			details: error.message
		});
	}
});

app.use((req, res) => {
	res.status(404).json({
		error: "The requested resource does not exist on this server.",
		path: req.originalUrl
	});
});

// async function uploadToZoho(files, accessToken, category) {

// 	try {
// 		const formData = new FormData();

// 		files.forEach((fileData, index) => {
// 			const base64Data = fileData.data.split(',')[1]; // Remove data URL prefix
// 			const fileBuffer = Buffer.from(base64Data, 'base64');

// 			// Append each file with unique field name
// 			formData.append(`file`, fileBuffer, {
// 				filename: fileData.name,
// 				contentType: fileData.type
// 			});
// 		});

// 		// Add category as metadata
// 		formData.append('category', category);


// 		const response = await axios.post('https://www.zohoapis.com/crm/v7/files', formData, {
// 			headers: {
// 				'Authorization': `Zoho-oauthtoken ${accessToken}`,
// 				...formData.getHeaders()
// 			},
// 			maxContentLength: Infinity,
// 			maxBodyLength: Infinity
// 		});

// 		return response.data;

// 	} catch (error) {
// 		console.log('===============');
// 		console.log("Upload ERROR ", error)
// 		console.log('================')
// 		return { data: [] };
// 	}
// }

module.exports = app;
