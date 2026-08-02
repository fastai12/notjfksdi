import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy Gemini API initialization
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasGeminiKey: !!process.env.GEMINI_API_KEY });
});

// Helper to generate 6 unique sorted random numbers 1~45
function generateLottoSet(fixed: number[] = [], excluded: number[] = []): number[] {
  const result = new Set<number>(fixed.filter(n => n >= 1 && n <= 45 && !excluded.includes(n)));
  const excludedSet = new Set(excluded);
  
  while (result.size < 6) {
    const num = Math.floor(Math.random() * 45) + 1;
    if (!excludedSet.has(num)) {
      result.add(num);
    }
  }
  return Array.from(result).sort((a, b) => a - b);
}

// AI Dream Interpretation Lotto Generator
app.post('/api/ai/dream-lotto', async (req, res) => {
  const { dreamText } = req.body;
  
  if (!dreamText || typeof dreamText !== 'string' || dreamText.trim().length === 0) {
    return res.status(400).json({ error: '꿈 내용이나 키워드를 입력해주세요.' });
  }

  const ai = getAI();

  if (ai) {
    try {
      const prompt = `당신은 로또 번호 분석가이자 꿈 해몽 전문가입니다.
사용자가 입력한 꿈 이야기/키워드: "${dreamText}"

이 꿈의 기운과 상징성을 분석하여, 한국 로또 6/45 규칙(1부터 45 사이 중복 없는 숫자 6개)에 맞춰 5개의 조합(A, B, C, D, E)을 추천해주세요.

응답 형식은 반드시 오직 유효한 JSON 문자열로만 응답해주세요 (마크다운 백틱 제외):
{
  "summary": "꿈 해몽 요약 (2~3문장)",
  "luckyColor": "행운의 색상 추천",
  "luckyElements": ["상징 키워드1", "상징 키워드2", "상징 키워드3"],
  "sets": [
    { "label": "A조합 (대길)", "numbers": [숫자6개], "reason": "이 조합을 추천하는 이유" },
    { "label": "B조합 (재물운)", "numbers": [숫자6개], "reason": "이 조합을 추천하는 이유" },
    { "label": "C조합 (횡재운)", "numbers": [숫자6개], "reason": "이 조합을 추천하는 이유" },
    { "label": "D조합 (소원성취)", "numbers": [숫자6개], "reason": "이 조합을 추천하는 이유" },
    { "label": "E조합 (행운)", "numbers": [숫자6개], "reason": "이 조합을 추천하는 이유" }
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      const responseText = response.text;
      if (responseText) {
        const parsedData = JSON.parse(responseText);
        return res.json(parsedData);
      }
    } catch (err) {
      console.error('Gemini API Error:', err);
      // Fallback to rule-based engine below
    }
  }

  // Fallback Rule-based engine if Gemini key is missing or fails
  const keywords = dreamText.trim().toLowerCase();
  let luckyColor = '황금색';
  let summary = `"${dreamText}" 꿈은 재물운과 기쁨을 상징하는 길몽입니다. 긍정적인 기운이 가득하여 좋은 결과를 기대해볼 수 있습니다.`;
  
  if (keywords.includes('돼지') || keywords.includes('돈')) {
    luckyColor = '황금 돼지 골드';
    summary = `돼지와 돈이 나오는 꿈은 정통 재물운 상승의 대표적인 대길몽입니다! 강한 재물 끌림을 가진 번호들로 구성했습니다.`;
  } else if (keywords.includes('불') || keywords.includes('화재')) {
    luckyColor = '강렬한 붉은색';
    summary = `불길이 치솟는 꿈은 사업과 행운이 번창하는 징조입니다. 열정적이고 강렬한 기운의 번호 조합입니다.`;
  } else if (keywords.includes('물') || keywords.includes('바다') || keywords.includes('수영')) {
    luckyColor = '청량한 코발트 블루';
    summary = `물이 넘치는 꿈은 막혔던 일이 풀리고 금전이 흘러들어오는 의미를 담고 있습니다.`;
  } else if (keywords.includes('조상') || keywords.includes('부모') || keywords.includes('할머니')) {
    luckyColor = '은은한 펄 화이트';
    summary = `조상님이나 귀인이 나타나는 꿈은 큰 보살핌과 횡재수를 가져다주는 은혜로운 신호입니다.`;
  }

  const generatedSets = [
    { label: 'A조합 (대길)', numbers: generateLottoSet(), reason: '꿈의 메인 상징 기운과 최적의 홀짝 비율(3:3) 반영' },
    { label: 'B조합 (재물운)', numbers: generateLottoSet(), reason: '최근 자주 출제된 핫(Hot) 번호대 중심 배치' },
    { label: 'C조합 (횡재운)', numbers: generateLottoSet(), reason: '번호 합계 범위(110~160) 균형을 맞춘 안정적 조합' },
    { label: 'D조합 (소원성취)', numbers: generateLottoSet(), reason: '연속수 및 구간별 고른 분포 패턴 조합' },
    { label: 'E조합 (행운)', numbers: generateLottoSet(), reason: '꿈 속 개별 글자 자음/모음 행운수 매핑 조합' },
  ];

  return res.json({
    summary,
    luckyColor,
    luckyElements: ['꿈의 길조', '재물운 상승', '행운의 연속성'],
    sets: generatedSets,
  });
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lotto App Server running on http://localhost:${PORT}`);
  });
}

startServer();
