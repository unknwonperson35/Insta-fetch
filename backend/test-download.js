const axios = require('axios');

async function runTest() {
    const url = 'http://localhost:5000/download';

    console.log('Testing Reel...');
    try {
        const res1 = await axios.post(url, { url: 'https://www.instagram.com/reel/DE-sN43B70p/' });
        console.log('Reel Result:', res1.data);
    } catch (err) {
        console.error('Reel Error:', err.response?.data || err.message);
    }

    console.log('\nTesting Post...');
    try {
        const res2 = await axios.post(url, { url: 'https://www.instagram.com/p/DFI76_ZTH6W/' }); // A generic post url
        console.log('Post Result:', res2.data);
    } catch (err) {
        console.error('Post Error:', err.response?.data || err.message);
    }
}

runTest();
