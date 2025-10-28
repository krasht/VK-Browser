# Конфигурация для мини-приложения ВКонтакте

## Настройки приложения в VK Apps

### Основная информация
- **Название**: VK Browser
- **Описание**: Мини-приложение браузера для ВКонтакте
- **Категория**: Утилиты
- **Возрастные ограничения**: 0+

### URL настройки
- **URL приложения**: `https://krasht.github.io/VK-Browser/`
- **URL для разработки**: `https://krasht.github.io/VK-Browser/`
- **URL для мобильных устройств**: `https://krasht.github.io/VK-Browser/`

### Разрешения
- `vk_api` - доступ к VK API
- `storage` - локальное хранилище
- `notifications` - уведомления (опционально)

### Настройки безопасности
- **HTTPS обязателен**: Да
- **CORS настройки**: Разрешены все домены
- **Content Security Policy**: Настроена в manifest.json

## Переменные окружения

Создайте файл `.env` для локальной разработки:

```env
VK_APP_ID=your_app_id
VK_APP_SECRET=your_app_secret
VK_REDIRECT_URI=https://yourdomain.com/
VK_API_VERSION=5.131
```

## Настройки сервера

### Apache (.htaccess)
```apache
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Кэширование статических файлов
<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
    ExpiresByType image/png "access plus 1 month"
    ExpiresByType image/jpg "access plus 1 month"
    ExpiresByType image/jpeg "access plus 1 month"
</IfModule>

# CORS заголовки
<IfModule mod_headers.c>
    Header always set Access-Control-Allow-Origin "*"
    Header always set Access-Control-Allow-Methods "GET, POST, OPTIONS"
    Header always set Access-Control-Allow-Headers "Content-Type, Authorization"
</IfModule>
```

### Nginx
```nginx
server {
    listen 443 ssl;
    server_name yourdomain.com;
    
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    root /var/www/vk-browser;
    index index.html;
    
    # Принудительное HTTPS
    if ($scheme != "https") {
        return 301 https://$server_name$request_uri;
    }
    
    # Кэширование
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1M;
        add_header Cache-Control "public, immutable";
    }
    
    # CORS заголовки
    add_header Access-Control-Allow-Origin "*" always;
    add_header Access-Control-Allow-Methods "GET, POST, OPTIONS" always;
    add_header Access-Control-Allow-Headers "Content-Type, Authorization" always;
    
    # Обработка OPTIONS запросов
    if ($request_method = 'OPTIONS') {
        return 204;
    }
}
```

## Тестирование

### Локальное тестирование
1. Запустите локальный сервер:
   ```bash
   # Python
   python -m http.server 8000
   
   # Node.js
   npx serve .
   
   # PHP
   php -S localhost:8000
   ```

2. Используйте ngrok для HTTPS туннеля:
   ```bash
   ngrok http 8000
   ```

3. Обновите URL в настройках VK Apps на полученный ngrok URL

### Тестирование в ВКонтакте
1. Включите режим разработки в настройках приложения
2. Добавьте тестовые аккаунты
3. Протестируйте все функции браузера
4. Проверьте работу на мобильных устройствах

## Мониторинг и аналитика

### VK Analytics
Включите аналитику в настройках приложения для отслеживания:
- Количество пользователей
- Время использования
- Популярные функции

### Логирование ошибок
Добавьте в script.js:
```javascript
window.addEventListener('error', (e) => {
    console.error('Browser Error:', e.error);
    // Отправка ошибок на сервер аналитики
});
```

## Производственное развертывание

### Checklist перед публикацией
- [ ] Все файлы загружены на HTTPS сервер
- [ ] SSL сертификат действителен
- [ ] CORS настроен корректно
- [ ] Приложение протестировано на всех устройствах
- [ ] Настройки VK Apps заполнены
- [ ] Режим разработки отключен
- [ ] Приложение опубликовано

### Резервное копирование
- Сохраните копии всех файлов
- Документируйте настройки сервера
- Сохраните настройки VK Apps

## Обновления

### Процедура обновления
1. Обновите файлы на сервере
2. Очистите кэш браузера
3. Протестируйте обновления
4. Уведомите пользователей о новых функциях

### Версионирование
Обновляйте версию в:
- `manifest.json`
- `manifest.webmanifest`
- `README.md`
