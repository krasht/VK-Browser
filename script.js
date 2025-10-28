// Основной класс браузера
class VKBrowser {
    constructor() {
        this.currentTab = 1;
        this.tabs = new Map();
        this.history = new Map();
        this.settings = this.loadSettings();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupVKBridge();
        this.createInitialTab();
        this.updateUI();
    }

    // Настройка VK Bridge для мини-приложения
    setupVKBridge() {
        if (typeof vkBridge !== 'undefined') {
            vkBridge.send('VKWebAppInit');
            
            // Обработка событий от VK
            vkBridge.subscribe((e) => {
                switch (e.detail.type) {
                    case 'VKWebAppUpdateConfig':
                        this.handleVKConfigUpdate(e.detail.data);
                        break;
                    case 'VKWebAppViewHide':
                        this.handleViewHide();
                        break;
                    case 'VKWebAppViewRestore':
                        this.handleViewRestore();
                        break;
                }
            });
        }
    }

    // Создание начальной вкладки
    createInitialTab() {
        const tabData = {
            id: this.currentTab,
            url: this.settings.homePage || 'https://vk.com',
            title: 'Новая вкладка',
            history: [],
            historyIndex: -1
        };
        
        this.tabs.set(this.currentTab, tabData);
        this.history.set(this.currentTab, []);
        this.loadURL(tabData.url);
    }

    // Настройка обработчиков событий
    setupEventListeners() {
        // Навигационные кнопки
        document.getElementById('backBtn').addEventListener('click', () => this.goBack());
        document.getElementById('forwardBtn').addEventListener('click', () => this.goForward());
        document.getElementById('refreshBtn').addEventListener('click', () => this.refresh());
        document.getElementById('fullscreenBtn').addEventListener('click', () => this.toggleFullscreen());
        document.getElementById('printBtn').addEventListener('click', () => this.printPage());

        // Адресная строка
        document.getElementById('urlInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.navigateToURL();
            }
        });
        document.getElementById('goBtn').addEventListener('click', () => this.navigateToURL());
        
        // Дополнительные кнопки
        document.getElementById('homeBtn').addEventListener('click', () => this.goHome());
        document.getElementById('settingsBtn').addEventListener('click', () => this.openSettingsModal());

        // Закладки
        document.querySelectorAll('.bookmark-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const url = e.target.getAttribute('data-url');
                this.loadURL(url);
            });
        });

        // Вкладки
        document.querySelector('.new-tab-btn').addEventListener('click', () => this.createNewTab());

        // Настройки
        document.getElementById('saveSettings').addEventListener('click', () => this.saveSettings());
        document.getElementById('cancelSettings').addEventListener('click', () => this.closeSettingsModal());
        document.querySelector('.close-modal').addEventListener('click', () => this.closeSettingsModal());

        // Клик вне модального окна
        document.getElementById('settingsModal').addEventListener('click', (e) => {
            if (e.target.id === 'settingsModal') {
                this.closeSettingsModal();
            }
        });

        // Обработка iframe
        const iframe = document.getElementById('browserFrame');
        iframe.addEventListener('load', () => this.onPageLoad());
    }

    // Навигация по URL
    navigateToURL() {
        const urlInput = document.getElementById('urlInput');
        let url = urlInput.value.trim();
        
        if (!url) return;

        // Добавление протокола если его нет
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
        }

        this.loadURL(url);
    }

    // Загрузка URL
    loadURL(url) {
        try {
            const iframe = document.getElementById('browserFrame');
            const currentTabData = this.tabs.get(this.currentTab);
            
            // Валидация URL
            if (!this.isValidURL(url)) {
                // Попытка поиска через поисковую систему
                url = this.getSearchURL(url);
            }
            
            // Обновление истории
            if (currentTabData) {
                currentTabData.historyIndex++;
                currentTabData.history = currentTabData.history.slice(0, currentTabData.historyIndex);
                currentTabData.history.push(url);
                currentTabData.url = url;
            }

            // Обновление адресной строки
            document.getElementById('urlInput').value = url;
            
            // Загрузка страницы с полными правами
            iframe.src = url;
            
            // Обновление статуса
            this.updateStatus('Загрузка...');
            
            // Добавляем обработчики для полноценной работы
            this.setupIframeHandlers(iframe);
            
        } catch (error) {
            console.error('Ошибка загрузки URL:', error);
            this.updateStatus('Ошибка загрузки');
        }
    }

    // Обработка загрузки страницы
    onPageLoad() {
        const iframe = document.getElementById('browserFrame');
        const currentTabData = this.tabs.get(this.currentTab);
        
        try {
            // Получение заголовка страницы (ограничено CORS)
            const url = iframe.src;
            const domain = new URL(url).hostname;
            
            if (currentTabData) {
                currentTabData.title = domain;
                this.updateTabTitle(this.currentTab, domain);
            }
            
            this.updateStatus('Готов');
            this.updatePageInfo(domain);
            this.updateNavigationButtons();
            
        } catch (error) {
            console.error('Ошибка обработки загрузки:', error);
            this.updateStatus('Ошибка');
        }
    }

    // Навигация назад
    goBack() {
        const currentTabData = this.tabs.get(this.currentTab);
        if (currentTabData && currentTabData.historyIndex > 0) {
            currentTabData.historyIndex--;
            const url = currentTabData.history[currentTabData.historyIndex];
            this.loadURL(url);
        }
    }

    // Навигация вперед
    goForward() {
        const currentTabData = this.tabs.get(this.currentTab);
        if (currentTabData && currentTabData.historyIndex < currentTabData.history.length - 1) {
            currentTabData.historyIndex++;
            const url = currentTabData.history[currentTabData.historyIndex];
            this.loadURL(url);
        }
    }

    // Обновление страницы
    refresh() {
        const iframe = document.getElementById('browserFrame');
        iframe.src = iframe.src;
        this.updateStatus('Обновление...');
    }

    // Переход на домашнюю страницу
    goHome() {
        const homePage = this.settings.homePage || 'https://vk.com';
        this.loadURL(homePage);
    }

    // Полноэкранный режим
    toggleFullscreen() {
        if (browserExtensions) {
            browserExtensions.toggleFullscreen();
        }
    }

    // Печать страницы
    printPage() {
        if (browserExtensions) {
            browserExtensions.printPage();
        }
    }

    // Создание новой вкладки
    createNewTab() {
        const newTabId = Date.now();
        const tabElement = document.createElement('div');
        tabElement.className = 'tab';
        tabElement.setAttribute('data-tab', newTabId);
        
        const tabTitle = document.createElement('span');
        tabTitle.className = 'tab-title';
        tabTitle.textContent = 'Новая вкладка';
        
        const closeBtn = document.createElement('button');
        closeBtn.className = 'close-tab';
        closeBtn.textContent = '×';
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeTab(newTabId);
        });
        
        tabElement.appendChild(tabTitle);
        tabElement.appendChild(closeBtn);
        
        // Вставка перед кнопкой новой вкладки
        const newTabBtn = document.querySelector('.new-tab-btn');
        newTabBtn.parentNode.insertBefore(tabElement, newTabBtn);
        
        // Создание данных вкладки
        const tabData = {
            id: newTabId,
            url: this.settings.homePage || 'https://vk.com',
            title: 'Новая вкладка',
            history: [],
            historyIndex: -1
        };
        
        this.tabs.set(newTabId, tabData);
        this.history.set(newTabId, []);
        
        // Переключение на новую вкладку
        this.switchToTab(newTabId);
    }

    // Переключение на вкладку
    switchToTab(tabId) {
        // Обновление активной вкладки
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
        
        this.currentTab = tabId;
        const tabData = this.tabs.get(tabId);
        
        if (tabData) {
            // Обновление iframe
            document.getElementById('browserFrame').src = tabData.url;
            document.getElementById('urlInput').value = tabData.url;
            this.updateTabTitle(tabId, tabData.title);
            this.updateNavigationButtons();
        }
    }

    // Закрытие вкладки
    closeTab(tabId) {
        if (this.tabs.size <= 1) return; // Не закрываем последнюю вкладку
        
        const tabElement = document.querySelector(`[data-tab="${tabId}"]`);
        if (tabElement) {
            tabElement.remove();
        }
        
        this.tabs.delete(tabId);
        this.history.delete(tabId);
        
        // Если закрыли активную вкладку, переключаемся на первую доступную
        if (this.currentTab === tabId) {
            const firstTab = this.tabs.keys().next().value;
            if (firstTab) {
                this.switchToTab(firstTab);
            }
        }
    }

    // Обновление заголовка вкладки
    updateTabTitle(tabId, title) {
        const tabElement = document.querySelector(`[data-tab="${tabId}"] .tab-title`);
        if (tabElement) {
            tabElement.textContent = title;
        }
        
        const tabData = this.tabs.get(tabId);
        if (tabData) {
            tabData.title = title;
        }
    }

    // Обновление кнопок навигации
    updateNavigationButtons() {
        const currentTabData = this.tabs.get(this.currentTab);
        const backBtn = document.getElementById('backBtn');
        const forwardBtn = document.getElementById('forwardBtn');
        
        if (currentTabData) {
            backBtn.disabled = currentTabData.historyIndex <= 0;
            forwardBtn.disabled = currentTabData.historyIndex >= currentTabData.history.length - 1;
        }
    }

    // Обновление статуса
    updateStatus(status) {
        document.getElementById('statusText').textContent = status;
    }

    // Обновление информации о странице
    updatePageInfo(info) {
        document.getElementById('pageInfo').textContent = info;
    }

    // Обновление UI
    updateUI() {
        this.updateNavigationButtons();
        this.updateStatus('Готов');
    }

    // Загрузка настроек
    loadSettings() {
        const defaultSettings = {
            homePage: 'https://vk.com',
            searchEngine: 'google',
            blockAds: false
        };
        
        try {
            const saved = localStorage.getItem('vkBrowserSettings');
            return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
        } catch (error) {
            console.error('Ошибка загрузки настроек:', error);
            return defaultSettings;
        }
    }

    // Сохранение настроек
    saveSettings() {
        const settings = {
            homePage: document.getElementById('homePage').value,
            searchEngine: document.getElementById('searchEngine').value,
            blockAds: document.getElementById('blockAds').checked
        };
        
        try {
            localStorage.setItem('vkBrowserSettings', JSON.stringify(settings));
            this.settings = settings;
            this.closeSettingsModal();
            this.updateStatus('Настройки сохранены');
        } catch (error) {
            console.error('Ошибка сохранения настроек:', error);
            this.updateStatus('Ошибка сохранения настроек');
        }
    }

    // Открытие модального окна настроек
    openSettingsModal() {
        document.getElementById('homePage').value = this.settings.homePage;
        document.getElementById('searchEngine').value = this.settings.searchEngine;
        document.getElementById('blockAds').checked = this.settings.blockAds;
        document.getElementById('settingsModal').style.display = 'block';
    }

    // Закрытие модального окна настроек
    closeSettingsModal() {
        document.getElementById('settingsModal').style.display = 'none';
    }

    // Валидация URL
    isValidURL(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    // Получение URL поиска
    getSearchURL(query) {
        const searchEngines = {
            google: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
            yandex: `https://yandex.ru/search/?text=${encodeURIComponent(query)}`,
            bing: `https://www.bing.com/search?q=${encodeURIComponent(query)}`
        };
        
        return searchEngines[this.settings.searchEngine] || searchEngines.google;
    }

    // Настройка обработчиков iframe для полноценной работы
    setupIframeHandlers(iframe) {
        // Обработка ошибок загрузки
        iframe.addEventListener('error', (e) => {
            console.error('Iframe load error:', e);
            this.updateStatus('Ошибка загрузки страницы');
        });

        // Обработка успешной загрузки
        iframe.addEventListener('load', () => {
            this.onPageLoad();
            
            // Попытка получить заголовок страницы
            try {
                const doc = iframe.contentDocument || iframe.contentWindow.document;
                if (doc && doc.title) {
                    this.updateTabTitle(this.currentTab, doc.title);
                }
            } catch (e) {
                // CORS ограничения - используем домен
                const url = iframe.src;
                const domain = new URL(url).hostname;
                this.updateTabTitle(this.currentTab, domain);
            }
        });

        // Обработка навигации внутри iframe
        iframe.addEventListener('beforeunload', () => {
            this.updateStatus('Загрузка...');
        });
    }

    // Улучшенная навигация по URL
    navigateToURL() {
        const urlInput = document.getElementById('urlInput');
        let url = urlInput.value.trim();
        
        if (!url) return;

        // Обработка различных форматов URL
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            // Проверяем, является ли это доменом
            if (url.includes('.') && !url.includes(' ')) {
                url = 'https://' + url;
            } else {
                // Это поисковый запрос
                url = this.getSearchURL(url);
            }
        }

        this.loadURL(url);
    }

    // Обработчики событий VK
    handleVKConfigUpdate(data) {
        console.log('VK Config Update:', data);
        // Обработка обновления конфигурации VK
    }

    handleViewHide() {
        console.log('VK View Hide');
        // Обработка скрытия приложения
    }

    handleViewRestore() {
        console.log('VK View Restore');
        // Обработка восстановления приложения
    }
}

// Инициализация браузера при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.vkBrowser = new VKBrowser();
    
    // Добавление обработчика для открытия настроек (можно добавить кнопку в интерфейс)
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === ',') {
            e.preventDefault();
            window.vkBrowser.openSettingsModal();
        }
    });
});

// Экспорт для использования в других модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VKBrowser;
}
