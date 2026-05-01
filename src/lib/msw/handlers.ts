// src/lib/msw/handlers.ts
import { http, HttpResponse } from 'msw';

const MOCK_MATCHES = [
  { id: 'm1', home: 'Манчестер Сити', away: 'Арсенал', score: { home: 1, away: 1 }, minute: 67, status: 'LIVE', league: 'АПЛ' },
  { id: 'm2', home: 'Барселона', away: 'Реал Мадрид', score: { home: 0, away: 0 }, minute: 12, status: 'LIVE', league: 'Ла Лига' },
  { id: 'm3', home: 'Бавария', away: 'Дортмунд', score: { home: 2, away: 1 }, minute: 89, status: 'FINISHED', league: 'Бундеслига' },
];

export const handlers = [
  http.get('http://api/matches', () => HttpResponse.json({ matches: MOCK_MATCHES })),

  http.get('http://api/matches/:id', ({ params, request }) => {
    console.log(request.method, params)
    const { id } = params;
    const match = MOCK_MATCHES.find((m) => m.id === id);
    return HttpResponse.json({ match, ts: Date.now() })
  }
  ),

  http.post('/api/ai/analyze', async () => {
    const stream = new ReadableStream({
      start(controller) {
        const chunks = [
          { type: 'text', content: '📊 **Общий анализ:** Хозяева контролируют центр поля (58% владения), но допускают много потерь при выходе из обороны.\n' },
          { type: 'widget', widgetType: 'stat', payload: { 'Владение': '58%', 'Удары в створ': '4:2', 'xG': '1.42 : 0.87', 'Прессинг': 'Высокий' } },
          { type: 'text', content: '⚠️ **Тактический риск:** Гости активно используют правый фланг после 30-й минуты.\n' },
          {
            type: 'widget', widgetType: 'timeline', payload: [
              { minute: 12, pressure: 'high' },
              { minute: 34, pressure: 'low' },
              { minute: 56, pressure: 'medium' },
              { minute: 78, pressure: 'high' }
            ]
          },
          { type: 'text', content: '🔮 **Прогноз:** Вероятен гол в последние 15 минут при стандарте или перехвате.\n' }
        ];

        let i = 0;
        const push = () => {
          if (i >= chunks.length) { controller.close(); return; }
          controller.enqueue(new TextEncoder().encode(JSON.stringify(chunks[i]) + '\n'));
          i++;
          setTimeout(push, 600 + Math.random() * 400);
        };
        push();
      }
    });

    return new HttpResponse(stream, { headers: { 'Content-Type': 'application/x-ndjson' } });
  }),
];