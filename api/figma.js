// api/figma.js
const https = require('https');

function figmaRequest(path, token) {
    return new Promise((resolve, reject) => {
        const req = https.request({
            hostname: 'api.figma.com',
            path,
            method: 'GET',
            headers: { 'X-Figma-Token': token, 'Accept': 'application/json' },
        }, (res) => {
            res.setEncoding('utf8');
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => resolve({ statusCode: res.statusCode, data }));
            res.on('error', reject);
        });
        req.setTimeout(9000, () => req.destroy(new Error('Figma API timeout (9s)')));
        req.on('error', reject);
        req.end();
    });
}

module.exports = async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Figma-Token');

    if (req.method === 'OPTIONS') return res.status(200).end();

    const { fileKey, depth, ids } = req.query;
    const token = req.headers['x-figma-token'];

    if (!fileKey) return res.status(400).json({ error: '파일 키가 필요합니다' });
    if (!token) return res.status(401).json({ error: 'Figma 토큰이 필요합니다' });

    try {
        const params = new URLSearchParams();
        if (depth) params.set('depth', depth);
        if (ids) params.set('ids', ids);
        const qs = params.toString() ? `?${params}` : '';
        const apiPath = ids
            ? `/v1/files/${encodeURIComponent(fileKey)}/nodes${qs}`
            : `/v1/files/${encodeURIComponent(fileKey)}${qs}`;

        const response = await figmaRequest(apiPath, token);
        console.log(`[figma] ${apiPath} status=${response.statusCode} bytes=${response.data.length}`);

        if (response.statusCode !== 200) {
            console.error('[figma] upstream body:', response.data.slice(0, 500));
            return res.status(response.statusCode).json({
                error: response.statusCode === 403
                    ? '토큰이 유효하지 않거나 파일 접근 권한이 없어요'
                    : response.statusCode === 404
                    ? '파일을 찾을 수 없어요'
                    : `Figma API 오류 (${response.statusCode})`
            });
        }

        // 4.5MB 응답 한도 보호
        if (response.data.length > 4_000_000) {
            console.warn(`[figma] response too large: ${response.data.length} bytes`);
            return res.status(413).json({
                error: '파일이 너무 커요. depth 파라미터를 사용해주세요.',
                hint: `?depth=4 또는 ?ids=...로 부분 조회`
            });
        }

        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.status(200).send(response.data);  // JSON.parse → res.json 왕복 생략
    } catch (error) {
        console.error('[figma] server error:', error && error.stack || error);
        return res.status(500).json({
            error: '서버 오류: ' + (error && error.message || 'Unknown error')
        });
    }
};