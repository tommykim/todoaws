# Todo App - React + Node.js + MySQL

React 프론트엔드와 Node.js/Express 백엔드로 구성된 Todo CRUD 애플리케이션입니다. 데이터는 MySQL에 저장하고, API 문서는 Swagger UI로 제공합니다.

이 README는 로컬 실행 방법과 함께 **AWS EC2에 Apache 웹서버를 사용해 배포하는 방법**을 설명합니다.

---

## 기술 스택

| 영역 | 기술 | 버전 |
| --- | --- | --- |
| Frontend | React, Vite | React 19.2.0 |
| Backend | Node.js, Express | Express 4.19.2 |
| Database | MySQL, mysql2 | mysql2 3.11.3 |
| API Docs | Swagger UI Express | 5.0.1 |
| Web Server | Apache HTTP Server | EC2에서 설치 |

---

## 프로젝트 구조

```text
todo/
├─ src/
│  ├─ main.jsx
│  ├─ App.jsx
│  ├─ App.css
│  ├─ index.css
│  └─ components/
│     ├─ TodoForm.jsx
│     ├─ TodoList.jsx
│     └─ TodoItem.jsx
├─ swagger/
│  └─ swaggerDoc.js
├─ public/
├─ server.js
├─ package.json
├─ vite.config.js
└─ eslint.config.js
```

---

## 주요 기능

### Frontend

- Todo 목록 조회
- Todo 추가
- Todo 수정
- Todo 삭제
- 로딩 상태 표시
- API 요청 실패 시 에러 메시지 표시

### Backend API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/todos` | Todo 전체 목록 조회 |
| POST | `/api/todos` | Todo 추가 |
| PUT | `/api/todos/:id` | Todo 수정 |
| DELETE | `/api/todos/:id` | Todo 삭제 |

Swagger UI는 `/docs` 경로에서 확인할 수 있습니다.

---

## 데이터베이스 설정

현재 `server.js`는 아래 MySQL 접속 정보를 사용합니다.

```js
host: 'localhost'
user: 'root'
password: '0000'
database: 'test'
```

필요한 테이블은 다음과 같습니다.

```sql
CREATE DATABASE IF NOT EXISTS test;

USE test;

CREATE TABLE IF NOT EXISTS todos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  text VARCHAR(255) NOT NULL
);
```

운영 환경에서는 root 계정보다는 별도 DB 계정을 만들어 사용하는 것을 권장합니다.

---

## 로컬 실행 방법

### 1. 의존성 설치

```bash
npm install
```

### 2. MySQL 준비

MySQL에서 `test` 데이터베이스와 `todos` 테이블을 생성합니다.

### 3. 백엔드 서버 실행

```bash
npm run server
```

백엔드 API 서버는 `http://localhost:4000`에서 실행됩니다.

### 4. 프론트엔드 개발 서버 실행

```bash
npm run dev
```

프론트엔드는 `http://localhost:5173`에서 실행됩니다.

### 5. API 문서 확인

```text
http://localhost:4000/docs
```

---

## AWS EC2 + Apache 배포 가이드

이 가이드는 Ubuntu 기반 EC2 인스턴스를 기준으로 작성했습니다. 예시는 Ubuntu 22.04 또는 24.04에서 사용할 수 있습니다.

배포 구성은 다음과 같습니다.

```text
사용자 브라우저
   ↓
Apache :80
   ├─ React 정적 파일 서빙: /var/www/todo-app/dist
   ├─ /api  → Node.js Express 서버 http://127.0.0.1:4000
   └─ /docs → Node.js Express 서버 http://127.0.0.1:4000
```

즉, Apache가 외부 요청을 받고 React 빌드 파일을 제공하며, API 요청만 내부 Node 서버로 전달합니다.

---

## 1. EC2 인스턴스 준비

### 1-1. EC2 생성

AWS 콘솔에서 EC2 인스턴스를 생성합니다.

권장 설정:

- AMI: Ubuntu Server 22.04 LTS 또는 Ubuntu Server 24.04 LTS
- Instance type: 테스트용 `t2.micro` 또는 `t3.micro`
- Storage: 8GB 이상
- Key pair: SSH 접속용 키 생성 또는 기존 키 선택

### 1-2. 보안 그룹 설정

EC2 보안 그룹 인바운드 규칙에 아래 포트를 허용합니다.

| Type | Port | Source | 용도 |
| --- | --- | --- | --- |
| SSH | 22 | 내 IP | 서버 접속 |
| HTTP | 80 | 0.0.0.0/0 | 웹 서비스 접속 |
| HTTPS | 443 | 0.0.0.0/0 | SSL 적용 시 사용 |

Node.js가 사용하는 `4000` 포트는 외부에 열지 않는 것을 권장합니다. Apache가 내부에서 `127.0.0.1:4000`으로 프록시하기 때문입니다.

---

## 2. EC2 접속

로컬 PC에서 EC2에 SSH로 접속합니다.

```bash
ssh -i your-key.pem ubuntu@EC2_PUBLIC_IP
```

예시:

```bash
ssh -i todo-key.pem ubuntu@13.125.10.20
```

접속 후 패키지 목록을 업데이트합니다.

```bash
sudo apt update
sudo apt upgrade -y
```

커널 업데이트 안내가 나오면 한 번 재부팅한 뒤 다시 접속하는 것을 권장합니다.

```bash
sudo reboot
```

---

## 3. Swap 메모리 설정

EC2 `t2.micro`, `t3.micro`처럼 메모리가 1GB 수준인 인스턴스에서는 Node.js 설치, `npm install`, `npm run build`, MySQL 설치 과정에서 메모리가 부족해 SSH가 멈춘 것처럼 보일 수 있습니다.

작은 인스턴스를 사용하는 경우 Node.js를 설치하기 전에 2GB swap 파일을 먼저 설정하는 것을 권장합니다.

현재 메모리와 swap 상태를 확인합니다.

```bash
free -h
```

2GB swap 파일을 생성하고 활성화합니다.

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

swap이 적용됐는지 확인합니다.

```bash
free -h
```

재부팅 후에도 swap이 유지되도록 `/etc/fstab`에 등록합니다.

```bash
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

이미 swap이 충분히 잡혀 있다면 이 단계는 생략할 수 있습니다.

---

## 4. Node.js 설치

Node.js 20 LTS 설치 예시입니다.

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

설치 확인:

```bash
node -v
npm -v
```

---

## 5. Apache 설치

```bash
sudo apt install -y apache2
```

Apache 실행 상태 확인:

```bash
sudo systemctl status apache2
```

브라우저에서 아래 주소로 접속했을 때 Apache 기본 페이지가 보이면 정상입니다.

```text
http://EC2_PUBLIC_IP
```

---

## 6. MySQL 설치 및 DB 생성

MySQL 서버를 EC2 내부에 설치하는 방식입니다.

```bash
sudo apt install -y mysql-server
sudo systemctl enable mysql
sudo systemctl start mysql
```

MySQL 접속:

```bash
sudo mysql
```

데이터베이스와 테이블 생성:

```sql
CREATE DATABASE IF NOT EXISTS test;

USE test;

CREATE TABLE IF NOT EXISTS todos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  text VARCHAR(255) NOT NULL
);
```

현재 프로젝트의 `server.js`는 `root` 계정과 비밀번호 `0000`을 사용하도록 되어 있습니다. Ubuntu MySQL의 root 계정은 기본적으로 비밀번호 로그인이 막혀 있을 수 있으므로, 아래처럼 애플리케이션 전용 계정을 만드는 방식을 권장합니다.

```sql
CREATE USER IF NOT EXISTS 'todo_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON test.* TO 'todo_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

전용 계정을 사용할 경우 `server.js`의 MySQL 설정도 함께 수정해야 합니다.

```js
const pool = mysql.createPool({
  host: 'localhost',
  user: 'todo_user',
  password: 'your_password',
  database: 'test',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})
```

---

## 7. 프로젝트 업로드 또는 클론

EC2의 `/var/www/todo-app` 경로에 프로젝트를 배치하는 예시입니다.

### Git 저장소를 사용하는 경우

```bash
sudo mkdir -p /var/www
sudo chown -R ubuntu:ubuntu /var/www
cd /var/www
git clone YOUR_REPOSITORY_URL todo-app
cd todo-app
```

예시:

```bash
git clone https://github.com/your-name/todo-app.git todo-app
```

### 직접 업로드하는 경우

로컬 PC에서 `scp`로 업로드할 수 있습니다.

```bash
scp -i your-key.pem -r ./todo ubuntu@EC2_PUBLIC_IP:/var/www/todo-app
```

업로드 후 EC2에서 프로젝트 폴더로 이동합니다.

```bash
cd /var/www/todo-app
```

---

## 8. 의존성 설치 및 React 빌드

```bash
cd /var/www/todo-app
npm install
npm run build
```

빌드가 완료되면 `dist/` 폴더가 생성됩니다. Apache는 이 `dist/` 폴더를 웹 루트로 사용합니다.

---

## 9. Node.js 백엔드 실행 테스트

먼저 직접 백엔드 서버가 실행되는지 확인합니다.

```bash
cd /var/www/todo-app
npm run server
```

다른 SSH 터미널에서 API를 테스트합니다.

```bash
curl http://127.0.0.1:4000/api/todos
```

정상이라면 JSON 배열이 응답됩니다.

테스트 후 `Ctrl + C`로 서버를 종료합니다. 운영 환경에서는 다음 단계에서 PM2로 백그라운드 실행합니다.

---

## 10. PM2로 Node.js 서버 관리

PM2는 Node.js 애플리케이션을 백그라운드에서 실행하고, 장애 시 자동 재시작하며, 서버 재부팅 후에도 다시 실행되도록 관리할 수 있는 프로세스 매니저입니다.

### 10-1. PM2 설치

PM2를 전역으로 설치합니다.

```bash
sudo npm install -g pm2
```

설치 확인:

```bash
pm2 -v
```

### 10-2. Express API 서버 실행

프로젝트 폴더에서 `server.js`를 PM2로 실행합니다.

```bash
cd /var/www/todo-app
pm2 start server.js --name todo-api
```

실행 상태를 확인합니다.

```bash
pm2 status
```

로그를 확인합니다.

```bash
pm2 logs todo-api
```

### 10-3. 서버 재부팅 후 자동 실행 설정

현재 PM2 프로세스 목록을 저장합니다.

```bash
pm2 save
```

PM2 startup 명령을 생성합니다.

```bash
pm2 startup systemd
```

위 명령을 실행하면 `sudo env PATH=... pm2 startup systemd ...` 형태의 명령이 출력됩니다. 출력된 명령을 그대로 한 번 더 실행합니다.

예시:

```bash
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u ubuntu --hp /home/ubuntu
```

다시 저장합니다.

```bash
pm2 save
```

재부팅 후에도 실행되는지 확인하려면 EC2를 재부팅한 뒤 다시 접속해서 확인합니다.

```bash
sudo reboot
```

재접속 후:

```bash
pm2 status
curl http://127.0.0.1:4000/api/todos
```

### 10-4. 자주 사용하는 PM2 명령

```bash
pm2 status
pm2 logs todo-api
pm2 restart todo-api
pm2 stop todo-api
pm2 delete todo-api
```

API 응답도 함께 확인합니다.

```bash
curl http://127.0.0.1:4000/api/todos
```

---

## 11. Apache Reverse Proxy 설정

Apache가 React 정적 파일을 서빙하고, `/api`, `/docs` 요청은 Node.js 백엔드로 전달하도록 설정합니다.

### 11-1. Apache 모듈 활성화

```bash
sudo a2enmod proxy
sudo a2enmod proxy_http
sudo a2enmod rewrite
sudo a2enmod headers
```

### 11-2. VirtualHost 설정 파일 생성

```bash
sudo nano /etc/apache2/sites-available/todo-app.conf
```

도메인이 없는 경우 `ServerName`에는 EC2 Public IP를 넣거나 임시 도메인을 넣어도 됩니다.

```apache
<VirtualHost *:80>
    ServerName EC2_PUBLIC_IP

    DocumentRoot /var/www/todo-app/dist

    <Directory /var/www/todo-app/dist>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted

        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>

    ProxyPreserveHost On

    ProxyPass /api http://127.0.0.1:4000/api
    ProxyPassReverse /api http://127.0.0.1:4000/api

    ProxyPass /docs http://127.0.0.1:4000/docs
    ProxyPassReverse /docs http://127.0.0.1:4000/docs

    ErrorLog ${APACHE_LOG_DIR}/todo-app-error.log
    CustomLog ${APACHE_LOG_DIR}/todo-app-access.log combined
</VirtualHost>
```

도메인을 연결했다면 `ServerName`을 도메인으로 변경합니다.

```apache
ServerName example.com
```

### 11-3. 사이트 활성화

```bash
sudo a2dissite 000-default.conf
sudo a2ensite todo-app.conf
sudo apache2ctl configtest
sudo systemctl reload apache2
```

`apache2ctl configtest` 결과가 `Syntax OK`이면 정상입니다.

---

## 12. 배포 확인

브라우저에서 접속합니다.

```text
http://EC2_PUBLIC_IP
```

확인할 항목:

- Todo 화면이 표시되는지
- Todo 추가가 되는지
- Todo 수정이 되는지
- Todo 삭제가 되는지
- API 문서가 열리는지

API 문서:

```text
http://EC2_PUBLIC_IP/docs
```

API 직접 확인:

```text
http://EC2_PUBLIC_IP/api/todos
```

---

## 13. HTTPS 적용 선택 사항

도메인을 EC2에 연결했다면 Let's Encrypt와 Certbot으로 HTTPS를 적용할 수 있습니다.

```bash
sudo apt install -y certbot python3-certbot-apache
sudo certbot --apache -d example.com
```

인증서 자동 갱신 확인:

```bash
sudo certbot renew --dry-run
```

HTTPS 적용 후 접속 주소:

```text
https://example.com
```

---

## 14. 배포 후 업데이트 방법

코드를 수정한 뒤 EC2에서 다시 배포할 때는 아래 순서로 진행합니다.

```bash
cd /var/www/todo-app
git pull
npm install
npm run build
pm2 restart todo-api
sudo systemctl reload apache2
```

백엔드 코드만 수정했다면 `npm run build`는 생략할 수 있습니다.

프론트엔드 코드만 수정했다면 `pm2 restart todo-api`는 생략할 수 있습니다.

---

## 15. 자주 발생하는 문제

### 화면은 뜨는데 Todo 목록이 안 보이는 경우

Node.js 서버 상태를 확인합니다.

```bash
pm2 status
pm2 logs todo-api
```

API 응답을 확인합니다.

```bash
curl http://127.0.0.1:4000/api/todos
```

Apache 프록시 설정도 확인합니다.

```bash
sudo apache2ctl configtest
sudo tail -f /var/log/apache2/todo-app-error.log
```

### DB 연결 에러가 나는 경우

MySQL 실행 상태를 확인합니다.

```bash
sudo systemctl status mysql
```

DB와 테이블이 있는지 확인합니다.

```bash
sudo mysql
SHOW DATABASES;
USE test;
SHOW TABLES;
SELECT * FROM todos;
```

`server.js`의 MySQL 계정, 비밀번호, 데이터베이스 이름이 실제 설정과 같은지 확인합니다.

### Node.js 설치 또는 npm install 중 멈춘 것처럼 보이는 경우

메모리가 부족한 작은 EC2 인스턴스에서는 패키지 설치나 빌드 중 SSH 응답이 느려질 수 있습니다. 먼저 메모리와 swap 상태를 확인합니다.

```bash
free -h
```

swap이 없다면 이 문서의 `3. Swap 메모리 설정` 단계를 먼저 적용한 뒤 다시 진행합니다.

### Apache 접속이 안 되는 경우

보안 그룹에서 80번 포트가 열려 있는지 확인합니다.

Apache 상태를 확인합니다.

```bash
sudo systemctl status apache2
```

설정 문법을 확인합니다.

```bash
sudo apache2ctl configtest
```

### 4000 포트로 직접 접속이 안 되는 경우

정상적인 구성에서는 외부에서 `http://EC2_PUBLIC_IP:4000`으로 접속할 필요가 없습니다. 4000 포트는 EC2 내부에서만 사용하고, 외부 요청은 Apache의 80 또는 443 포트로 받는 구성이 더 안전합니다.

---

## npm 스크립트

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | Vite 개발 서버 실행 |
| `npm run build` | React 프로덕션 빌드 생성 |
| `npm run server` | Express API 서버 실행 |
| `npm run preview` | Vite 빌드 결과 미리보기 |
| `npm run lint` | ESLint 검사 |
