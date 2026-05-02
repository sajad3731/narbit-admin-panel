بله، مارکداون شما تقریباً کامل و بدون ایراد ساختاری است، اما چند نکته جزئی برای بهبود وجود دارد:

## مشکلات موجود:

1. **بلوک کد اول بسته نشده**: بعد از `cd <project-directory>` باید سه backtick برای بستن بلوک کد اضافه شود.

2. **تیتر "مراحل نصب" قبل از بلوک کد اول**: بهتر است قبل از بلوک کد git clone باشد.

## نسخه اصلاح‌شده:

````markdown
# راهنمای نصب و راه‌اندازی پروژه

این پروژه یک پنل ادمین مبتنی بر React + TypeScript + Vite است که از Keycloak برای احراز هویت استفاده می‌کند.

## پیش‌نیازها

- **Node.js**: نسخه 18 یا بالاتر
- **Yarn**: نسخه 1.22.22 (مدیریت بسته‌ها)
- **سرور Backend**: API سرور که پنل به آن متصل می‌شود
- **Keycloak**: سرور احراز هویت

## مراحل نصب و راه‌اندازی

### 1. دریافت پروژه از Git

```bash
git clone <repository-url>
cd <project-directory>

### 2. نصب وابستگی‌ها

bash
yarn install

### 3. تنظیم متغیرهای محیطی

یک فایل `.env` در ریشه پروژه ایجاد کنید و متغیرهای زیر را تنظیم کنید:

env
VITE_SERVER_URL=https://your-api-server.com
VITE_KEYCLOAK_URL=https://your-keycloak-server.com
VITE_KEYCLOAK_REALM=your-realm-name
VITE_KEYCLOAK_CLIENT_ID=your-client-id
VITE_REDIRECT_URI=https://your-frontend-domain.com

**توضیحات:**
- `VITE_SERVER_URL`: آدرس API سرور بک‌اند
- `VITE_KEYCLOAK_URL`: آدرس سرور Keycloak
- `VITE_KEYCLOAK_REALM`: نام Realm در Keycloak
- `VITE_KEYCLOAK_CLIENT_ID`: شناسه Client در Keycloak
- `VITE_REDIRECT_URI`: آدرس فرانت‌اند برای Redirect بعد از لاگین

### 4. بیلد پروژه برای Production

bash
yarn build

این دستور فایل‌های بهینه‌شده را در پوشه `dist` ایجاد می‌کند.

### 5. پیش‌نمایش محلی (اختیاری)

برای تست بیلد Production به صورت محلی:

bash
yarn start

### 6. دیپلوی روی سرور

#### روش 1: استفاده از Nginx

1. فایل‌های پوشه `dist` را به سرور منتقل کنید:

bash
scp -r dist/* user@server:/var/www/your-app/

2. تنظیمات Nginx:

nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/your-app;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}

3. راه‌اندازی مجدد Nginx:

bash
sudo systemctl restart nginx

#### روش 2: استفاده از Docker

1. یک `Dockerfile` در ریشه پروژه ایجاد کنید:

dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
RUN yarn build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

2. بیلد و اجرای Docker:

bash
docker build -t your-app .
docker run -d -p 80:80 your-app

## تنظیمات Keycloak

قبل از دیپلوی، مطمئن شوید در Keycloak:

1. یک Client با نام مشخص شده در `VITE_KEYCLOAK_CLIENT_ID` ایجاد کرده‌اید
2. **Valid Redirect URIs** را به آدرس فرانت‌اند اضافه کرده‌اید
3. **Web Origins** را برای CORS تنظیم کرده‌اید
4. **Access Type** را روی `public` قرار داده‌اید

## بررسی سلامت پروژه

بعد از دیپلوی:

1. مرورگر را باز کنید و به آدرس فرانت‌اند بروید
2. باید به صفحه لاگین Keycloak هدایت شوید
3. بعد از لاگین، باید به داشبورد پنل دسترسی داشته باشید
4. Console مرورگر را برای خطاهای احتمالی بررسی کنید

## اسکریپت‌های موجود

- `yarn dev`: اجرای محیط Development
- `yarn build`: بیلد برای Production
- `yarn start`: پیش‌نمایش بیلد Production
- `yarn lint`: بررسی کد با ESLint
- `yarn lint:fix`: اصلاح خودکار مشکلات ESLint

## عیب‌یابی رایج

### خطای CORS
اگر با خطای CORS مواجه شدید، مطمئن شوید:
- Web Origins در Keycloak تنظیم شده است
- سرور بک‌اند CORS را برای دامنه فرانت‌اند مجاز کرده است

### خطای Redirect
اگر بعد از لاگین به صفحه اشتباه هدایت می‌شوید:
- `VITE_REDIRECT_URI` را با آدرس دقیق فرانت‌اند تنظیم کنید
- Valid Redirect URIs در Keycloak را بررسی کنید

### خطای اتصال به API
اگر درخواست‌های API کار نمی‌کنند:
- `VITE_SERVER_URL` را بررسی کنید
- مطمئن شوید سرور بک‌اند در دسترس است
- Network tab در Developer Tools را بررسی کنید

## پشتیبانی

برای مشکلات و سوالات، یک Issue در مخزن Git ایجاد کنید.
```
````
