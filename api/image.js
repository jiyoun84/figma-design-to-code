// Vercel 서버리스 함수 - Figma 노드 이미지 URL 가져오기

export default async function handler(req, res) {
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
        const response = await fetch(
            `https://api.figma.com/v1/images/${fileKey}?ids=${nodeId}&format=png&scale=2`,
            { headers: { 'X-Figma-Token': token } }
        );

        if (!response.ok) {
            const errorText = await response.text();
            return res.status(response.status).json({
                error: `이미지 가져오기 실패: ${errorText}`
            });
        }

        const data = await response.json();
        return res.status(200).json(data);

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
