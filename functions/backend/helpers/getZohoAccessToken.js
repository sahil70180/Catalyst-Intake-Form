const getZohoAccessToken = async () => {
    try {
        const AUTH_URL = process.env.Z_TOKEN_DOMAIN;
        const CLIENT_ID = process.env.Z_CLIENT_ID;
        const CLIENT_SECRET = process.env.Z_CLIENT_SECRET;
        const REFRESH_TOKEN = process.env.Z_REFRESH_TOKEN;

        if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
            return { success: false, token: "", error: "Missing Zoho OAuth credentials in environment variables" };
        }

        const url = `${AUTH_URL}/oauth/v2/token?client_id=${CLIENT_ID}&client_secret=${CLIENT_SECRET}&grant_type=refresh_token&refresh_token=${REFRESH_TOKEN}`;

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            }
        });

        const data = await response.json();

        if (!response.ok || !data.access_token) {
            return { success: false, token: "", error: data.error || "Unknown error" };
        }
        return { success: true, token: data.access_token };

    } catch (error) {
        console.error("❌ Error fetching Zoho Access Token:", error);
        return { success: false, token: "", error: error.message };
    }
}


export default getZohoAccessToken;