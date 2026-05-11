# Design to Code

피그마 UI를 React 코드로 자동 변환하는 도구입니다.
레몬 디자인 시스템 연동 버전.

## 사용 방법

1. 배포된 URL 접속
2. Figma Personal Access Token 입력 (한 번만)
3. Figma 파일 URL 붙여넣고 "불러오기"
4. 프레임 선택해서 코드 확인
5. 복사 or 다운로드

## Figma 토큰 발급 방법

1. Figma → Settings → Security
2. Personal access tokens → "Generate new token"
3. 권한: `file_content:read`만 체크
4. 토큰 복사 (한 번만 표시됨!)

## 기술 스택

- HTML/CSS/JavaScript (Vanilla)
- Vercel Serverless Functions
- Figma REST API
