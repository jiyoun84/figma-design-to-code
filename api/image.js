// Vercel 서버리스 함수 - Figma 노드 이미지 URL 가져오기 (https 모듈 사용)

const https = require('https');

function figmaRequest(path, token) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'api.figma.com',
            path: path,
            method: 'GET',
            headers: {
                'X-Figma-Token': token
            }
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                resolve({
                    statusCode: res.statusCode,
                    data: data
                });
            });
        });

        req.on('error', reject);
        req.end();
    });
}

module.exports = async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Figma-Token');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    const { fileKey, nodeId } = req.query;
    const token = req.headers['x-figma-token'];

    if (!fileKey || !nodeId) {
        return res.status(400).json({ error: 'fileKey와 nodeId가 필요합니다' });
    }

    if (!token) {
        return res.status(401).json({ error: 'Figma 토큰이 필요합니다' });
    }

    try {
        const path = `/v1/images/${fileKey}?ids=${encodeURIComponent(nodeId)}&format=png&scale=2`;
        const response = await figmaRequest(path, token);

        if (response.statusCode !== 200) {
            return res.status(response.statusCode).json({
                error: `이미지 가져오기 실패 (${response.statusCode})`
            });
        }

        const data = JSON.parse(response.data);
        return res.status(200).json(data);

    } catch (error) {
        console.error('Server error:', error);
        return res.status(500).json({ 
            error: '서버 오류: ' + (error.message || 'Unknown error')
        });
    }
};
