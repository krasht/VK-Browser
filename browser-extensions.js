// Дополнительные функции для полноценного браузера

class BrowserExtensions {
    constructor(browser) {
        this.browser = browser;
        this.downloads = [];
        this.favorites = this.loadFavorites();
        this.history = this.loadHistory();
    }

    // Управление загрузками
    downloadFile(url, filename) {
        const download = {
            id: Date.now(),
            url: url,
            filename: filename,
            status: 'downloading',
            progress: 0,
            startTime: new Date()
        };
        
        this.downloads.push(download);
        this.updateDownloadsUI();
        
        // Симуляция загрузки (в реальном браузере здесь был бы fetch)
        setTimeout(() => {
            download.status = 'completed';
            download.progress = 100;
            this.updateDownloadsUI();
        }, 2000);
    }

    // Обновление UI загрузок
    updateDownloadsUI() {
        const downloadsContainer = document.getElementById('downloadsContainer');
        if (!downloadsContainer) return;
        
        downloadsContainer.innerHTML = this.downloads.map(download => `
            <div class="download-item">
                <span class="download-filename">${download.filename}</span>
                <div class="download-progress">
                    <div class="progress-bar" style="width: ${download.progress}%"></div>
                </div>
                <span class="download-status">${download.status}</span>
            </div>
        `).join('');
    }

    // Добавление в избранное
    addToFavorites(url, title) {
        const favorite = {
            id: Date.now(),
            url: url,
            title: title,
            dateAdded: new Date()
        };
        
        this.favorites.push(favorite);
        this.saveFavorites();
        this.updateFavoritesUI();
    }

    // Удаление из избранного
    removeFromFavorites(id) {
        this.favorites = this.favorites.filter(fav => fav.id !== id);
        this.saveFavorites();
        this.updateFavoritesUI();
    }

    // Обновление UI избранного
    updateFavoritesUI() {
        const favoritesContainer = document.getElementById('favoritesContainer');
        if (!favoritesContainer) return;
        
        favoritesContainer.innerHTML = this.favorites.map(favorite => `
            <div class="favorite-item">
                <a href="${favorite.url}" target="_blank">${favorite.title}</a>
                <button onclick="browserExtensions.removeFromFavorites(${favorite.id})">×</button>
            </div>
        `).join('');
    }

    // Добавление в историю
    addToHistory(url, title) {
        const historyItem = {
            id: Date.now(),
            url: url,
            title: title,
            visitTime: new Date()
        };
        
        this.history.unshift(historyItem);
        
        // Ограничиваем историю 1000 записей
        if (this.history.length > 1000) {
            this.history = this.history.slice(0, 1000);
        }
        
        this.saveHistory();
    }

    // Очистка истории
    clearHistory() {
        this.history = [];
        this.saveHistory();
        this.updateHistoryUI();
    }

    // Обновление UI истории
    updateHistoryUI() {
        const historyContainer = document.getElementById('historyContainer');
        if (!historyContainer) return;
        
        historyContainer.innerHTML = this.history.slice(0, 50).map(item => `
            <div class="history-item">
                <a href="${item.url}" target="_blank">${item.title}</a>
                <span class="history-time">${item.visitTime.toLocaleString()}</span>
            </div>
        `).join('');
    }

    // Сохранение данных в localStorage
    saveFavorites() {
        localStorage.setItem('browserFavorites', JSON.stringify(this.favorites));
    }

    saveHistory() {
        localStorage.setItem('browserHistory', JSON.stringify(this.history));
    }

    // Загрузка данных из localStorage
    loadFavorites() {
        try {
            const saved = localStorage.getItem('browserFavorites');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Ошибка загрузки избранного:', error);
            return [];
        }
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('browserHistory');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Ошибка загрузки истории:', error);
            return [];
        }
    }

    // Блокировка рекламы (базовая)
    blockAds() {
        const iframe = document.getElementById('browserFrame');
        if (!iframe) return;
        
        try {
            const doc = iframe.contentDocument || iframe.contentWindow.document;
            if (!doc) return;
            
            // Блокируем известные рекламные домены
            const adDomains = [
                'googlesyndication.com',
                'doubleclick.net',
                'googleadservices.com',
                'amazon-adsystem.com'
            ];
            
            // Удаляем рекламные элементы
            adDomains.forEach(domain => {
                const elements = doc.querySelectorAll(`[src*="${domain}"], [href*="${domain}"]`);
                elements.forEach(el => el.remove());
            });
            
        } catch (error) {
            // CORS ограничения - блокировка на уровне iframe невозможна
            console.log('Блокировка рекламы недоступна из-за CORS');
        }
    }

    // Полноэкранный режим
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error('Ошибка входа в полноэкранный режим:', err);
            });
        } else {
            document.exitFullscreen().catch(err => {
                console.error('Ошибка выхода из полноэкранного режима:', err);
            });
        }
    }

    // Печать страницы
    printPage() {
        const iframe = document.getElementById('browserFrame');
        if (!iframe) return;
        
        try {
            iframe.contentWindow.print();
        } catch (error) {
            console.error('Ошибка печати:', error);
            // Альтернативный способ
            window.open(iframe.src, '_blank').print();
        }
    }

    // Сохранение страницы
    savePage() {
        const iframe = document.getElementById('browserFrame');
        if (!iframe) return;
        
        try {
            const link = document.createElement('a');
            link.href = iframe.src;
            link.download = 'page.html';
            link.click();
        } catch (error) {
            console.error('Ошибка сохранения:', error);
        }
    }
}

// Инициализация расширений
let browserExtensions;

document.addEventListener('DOMContentLoaded', () => {
    if (window.vkBrowser) {
        browserExtensions = new BrowserExtensions(window.vkBrowser);
    }
});
