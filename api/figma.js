// Vercel 서버리스 함수 - Figma 파일 데이터 가져오기

module.exports = async (req, res) => {
    // CORS 헤더
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Figma-Token');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    const { fileKey } = req.query;
    const token = req.headers['x-figma-token'];

    if (!fileKey) {
        return res.status(400).json({ error: '파일 키가 필요합니다' });
    }

    if (!token) {
        return res.status(401).json({ error: 'Figma 토큰이 필요합니다' });
    }

    try {
        const response = await fetch(`https://api.figma.com/v1/files/${fileKey}`, {
            headers: { 'X-Figma-Token': token }
        });

        if (!response.ok) {
            const errorText = await response.text();
            return res.status(response.status).json({
                error: response.status === 403 
                    ? '토큰이 유효하지 않거나 파일 접근 권한이 없어요'
                    : response.status === 404
                    ? '파일을 찾을 수 없어요'
                    : `Figma API 오류 (${response.status})`
            });
        }

        const data = await response.json();
        return res.status(200).json(data);

    } catch (error) {
        console.error('Server error:', error);
        return res.status(500).json({ 
            error: '서버 오류: ' + (error.message || 'Unknown error')
        });
    }
};
