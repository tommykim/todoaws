const swaggerDoc = {
  openapi: '3.0.3',
  info: {
    title: 'Todo API',
    version: '1.0.0',
    description: 'MySQL에 저장되는 간단한 Todo CRUD API 문서',
  },
  servers: [{ url: 'http://localhost:4000' }],
  paths: {
    '/api/todos': {
      get: {
        summary: '전체 할 일 목록 조회',
        responses: {
          200: {
            description: '조회 성공',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Todo' },
                },
              },
            },
          },
        },
      },
      post: {
        summary: '새 할 일 추가',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TodoInput' },
            },
          },
        },
        responses: {
          201: {
            description: '추가 성공',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Todo' },
              },
            },
          },
          400: { description: '잘못된 요청' },
        },
      },
    },
    '/api/todos/{id}': {
      parameters: [
        {
          in: 'path',
          name: 'id',
          required: true,
          schema: { type: 'integer' },
          description: '수정/삭제할 항목 ID',
        },
      ],
      put: {
        summary: '기존 항목 수정',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TodoInput' },
            },
          },
        },
        responses: {
          200: {
            description: '수정 성공',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Todo' },
              },
            },
          },
          400: { description: '잘못된 요청' },
        },
      },
      delete: {
        summary: '기존 항목 삭제',
        responses: {
          204: { description: '삭제 성공' },
        },
      },
    },
  },
  components: {
    schemas: {
      Todo: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          text: { type: 'string', example: 'React 공부하기' },
        },
        required: ['id', 'text'],
      },
      TodoInput: {
        type: 'object',
        properties: {
          text: { type: 'string', example: 'React 공부하기' },
        },
        required: ['text'],
      },
    },
  },
}

export default swaggerDoc
