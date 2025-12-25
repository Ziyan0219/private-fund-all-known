import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // AMAC Policy Search API
  amac: router({
    search: publicProcedure
      .input(z.object({
        query: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        const response = await fetch('https://4vmqg32xkq.coze.site/stream_run', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6ImEzZmJiNmFhLTkxY2EtNGE5OC1iMTdjLWQzZDk3NDlkY2RjYSJ9.eyJpc3MiOiJodHRwczovL2FwaS5jb3plLmNuIiwiYXVkIjpbInhTZHhlZnNJa0hDZGw2TFFhSTBjd1pRY1d5R094UkFSIl0sImV4cCI6ODIxMDI2Njg3Njc5OSwiaWF0IjoxNzY2NjM2NTQzLCJzdWIiOiJzcGlmZmU6Ly9hcGkuY296ZS5jbi93b3JrbG9hZF9pZGVudGl0eS9pZDo3NTg2OTA1MzA4NjUyMzcyMDE0Iiwic3JjIjoiaW5ib3VuZF9hdXRoX2FjY2Vzc190b2tlbl9pZDo3NTg3NjQ2MTc3MzQwODE3NDQ4In0.A3Libl9ECoC4mNM3xr-vznqM5SsTvGGBEZjIA4WYgrKGEI_D-mjAeFSAK5INXbnskizOw-S3tJAHy29m6OBSOzTJAf-xZseskrZAryuTAyW-lviDCTw5YmTHQT3Tz9mOjnAf6NnO_Ln3iwqLKFueKffPOMniarlFt3XzJcDBnxtsCSCZKe8yVgMsA3InOklx7b_JICqAQGa_WoyBKf-iTIhW9G8Le0Qh8Yso1wr8pSX2y9Jy6R2_m4dvZpWJQnR7cG5UI1aWLaQ1o5jm8UyILajNeunNp2XGbXdu6l_5-LcEL32prKQ5Vf3zpPurjLkOrteGi0345VqslJsqBE4wsQ',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            content: {
              query: {
                prompt: [
                  {
                    type: 'text',
                    content: {
                      text: input.query
                    }
                  }
                ]
              }
            },
            type: 'query',
            project_id: 7586892540054421550
          }),
        });

        if (!response.ok) {
          throw new Error(`API request failed: ${response.status}`);
        }

        if (!response.body) {
          throw new Error('Response body is null');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          buffer += chunk;
          
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.trim() || !line.startsWith('data: ')) continue;
            
            try {
              const jsonStr = line.slice(6).trim();
              if (!jsonStr) continue;
              
              const data = JSON.parse(jsonStr);
              
              if (data.type === 'answer' && data.content?.answer) {
                fullContent += data.content.answer;
              }
            } catch (e) {
              console.warn('Failed to parse JSON:', e);
            }
          }
        }

        return {
          content: fullContent || '未能获取到回复内容，请重试。',
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
