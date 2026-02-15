# Todo App - React + Node.js 풀스택

React와 Node.js/Express를 이용한 풀스택 Todo 애플리케이션입니다.

---

## 기술 스택

| 영역 | 기술 | 버전 |
|------|------|------|
| 프론트엔드 | React | 19.2.0 |
| 번들러 | Vite | 7.3.1 |
| 백엔드 | Express | 4.19.2 |
| 데이터베이스 | MySQL2 | 3.11.3 |
| API 문서 | Swagger UI Express | 5.0.1 |
| 코드 품질 | ESLint | 9.39.1 |

---

## 프로젝트 구조

```
my-react-app/
├── src/
│   ├── main.jsx                    # React 진입점
│   ├── App.jsx                     # 메인 컴포넌트 (상태/API 관리)
│   ├── App.css                     # Todo 앱 스타일
│   ├── index.css                   # 전역 스타일
│   ├── box.jsx                     # 테스트용 컴포넌트
│   ├── assets/
│   │   └── react.svg
│   └── components/
│       ├── TodoForm.jsx            # 입력 폼 컴포넌트
│       ├── TodoList.jsx            # 목록 컨테이너 컴포넌트
│       └── TodoItem.jsx            # 개별 항목 컴포넌트
├── public/
│   └── vite.svg
├── swagger/
│   └── swaggerDoc.js               # OpenAPI 3.0 문서 정의
├── server.js                       # Express 백엔드 서버
├── package.json
├── vite.config.js
└── eslint.config.js
```

---

## 주요 기능

### 프론트엔드 (포트 5173)
- Todo 목록 조회 - 서버에서 데이터 fetch하여 표시
- Todo 추가 - 입력값 유효성 검사 후 POST 요청
- Todo 수정 - prompt로 입력받은 새 텍스트로 PUT 요청
- Todo 삭제 - DELETE 요청으로 항목 제거
- 로딩 상태 표시 - 데이터 로드 중 "불러오는 중입니다..." 표시
- 에러 처리 - 요청 실패 시 alert 메시지 표시

### 백엔드 (포트 4000)

| 메서드 | 경로 | 기능 |
|--------|------|------|
| GET | `/api/todos` | 전체 todo 목록 조회 (ID 역순) |
| POST | `/api/todos` | 새 todo 추가 |
| PUT | `/api/todos/:id` | 특정 todo 수정 |
| DELETE | `/api/todos/:id` | 특정 todo 삭제 |

- CORS 전체 허용
- `/docs` 경로에서 Swagger UI 접근 가능

---

## 컴포넌트 설명

### App.jsx
메인 컴포넌트. 상태 관리 및 API 통신을 담당합니다.
- `todos[]` - todo 항목 배열
- `input` - 입력창 텍스트
- `isLoading` - 로딩 상태
- `fetchTodos()` - 전체 목록 조회
- `addTodo()` - 새 항목 추가
- `editTodo(id)` - 항목 수정
- `deleteTodo(id)` - 항목 삭제

### TodoForm.jsx
사용자로부터 할 일을 입력받는 폼 컴포넌트입니다. 엔터 또는 "추가" 버튼으로 제출합니다.

### TodoList.jsx
todo 배열을 매핑하여 TodoItem을 렌더링하는 컨테이너입니다. 빈 상태일 때 "할 일이 없습니다" 메시지를 표시합니다.

### TodoItem.jsx
수정/삭제 버튼이 있는 개별 todo 항목 컴포넌트입니다.

---

## 데이터베이스 설정

MySQL `test` 데이터베이스에 아래 테이블이 필요합니다.

```sql
CREATE TABLE todos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  text VARCHAR(255) NOT NULL
);
```

MySQL 연결 정보 (`server.js`):
```
host: localhost
user: root
password: 0000
database: test
```

---

## 실행 방법

### 1. 의존성 설치
```bash
npm install
```

### 2. MySQL 데이터베이스 준비
위의 테이블 생성 SQL을 실행합니다.

### 3. 백엔드 서버 실행
```bash
npm run server
```
> http://localhost:4000 에서 실행됩니다.

### 4. 프론트엔드 개발 서버 실행
```bash
npm run dev
```
> http://localhost:5173 에서 실행됩니다.

### 5. API 문서 확인 (선택사항)
```
http://localhost:4000/docs
```

---

## 스크립트

| 명령어 | 설명 |
|--------|------|
| `npm run dev` | Vite 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | ESLint 코드 검사 |
| `npm run server` | Express 백엔드 서버 실행 |
