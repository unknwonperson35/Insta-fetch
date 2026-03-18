import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '',
    timeout: 35000,
    headers: { 'Content-Type': 'application/json' },
});

/**
 * Fetch media info for an Instagram URL.
 * Returns: { title, thumbnail, download_url, duration, uploader }
 */
export async function fetchMediaInfo(url) {
    const response = await api.post('/download', { url });
    return response.data;
}

export default api;
