# Инструкция по развертыванию на Netlify

## Быстрое развертывание

### 1. Подготовка файлов
Создайте ZIP архив со всеми файлами:
- index.html
- styles.css
- script.js
- manifest.json
- manifest.webmanifest
- .htaccess

### 2. Развертывание через Netlify
1. Перейдите на [netlify.com](https://netlify.com)
2. Нажмите **"Add new site"** → **"Deploy manually"**
3. Перетащите ZIP файл или выберите папку с файлами
4. Нажмите **"Deploy site"**

### 3. Получение URL
Netlify создаст случайный URL вида:
```
https://amazing-name-123456.netlify.app
```

### 4. Настройка кастомного домена (опционально)
1. В настройках сайта найдите **"Domain settings"**
2. Нажмите **"Add custom domain"**
3. Введите желаемое имя: `vk-browser-app`
4. Получите URL: `https://vk-browser-app.netlify.app`

### 5. Настройка в ВКонтакте
Используйте полученный Netlify URL:
```
https://vk-browser-app.netlify.app
```

## Преимущества Netlify:
- ✅ Drag & Drop развертывание
- ✅ Автоматический HTTPS
- ✅ Формы и функции
- ✅ CDN по всему миру
- ✅ Бесплатный план
