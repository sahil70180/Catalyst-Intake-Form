import axios from "axios";

const uploadToZoho = async (files, accessToken, category) => {
    try {
        const formData = new FormData();

        files.forEach((fileData, index) => {
            const base64Data = fileData.data.split(',')[1];
            const fileBuffer = Buffer.from(base64Data, 'base64');

            // Append each file with unique field name
            formData.append(`file`, fileBuffer, {
                filename: fileData.name,
                contentType: fileData.type
            });
        });

        // Add category as metadata
        formData.append('category', category);

        const response = await axios.post('https://www.zohoapis.com/crm/v7/files', formData, {
            headers: {
                'Authorization': `Zoho-oauthtoken ${accessToken}`,
                ...formData.getHeaders()
            },
            maxContentLength: Infinity,
            maxBodyLength: Infinity
        });

        return response.data;

    } catch (error) {
        console.log('===============');
        console.log("Upload ERROR ", error)
        console.log('================')
        return { data: {} };
    }
}
export default uploadToZoho;