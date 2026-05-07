/**
 * Экранировать строку для безопасной вставки в HTML
 *
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Получить карточку персонажа с новым дизайном
 *
 * @param character
 * @returns {string}
 */
function getCharacterCard(character) {
    // Обработка изображения
    let imageUrl = character.thumbnail;
    if (imageUrl && imageUrl.includes('via.placeholder.com')) {
        // Оставляем как есть
    } else if (imageUrl && !imageUrl.startsWith('http')) {
        imageUrl = 'https://cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0/api/images/xs/' + character.id + '.jpg';
    }

    const fullName = character.name || '';
    // Обрезаем длинное имя
    const name = fullName.length > 20 ? fullName.substring(0, 18) + '...' : fullName;

    return `
        <div class="col-sm-12 col-md-6 col-lg-4 col-xl-3 mb-4">
            <div class="hero-card" data-bs-toggle="modal" data-bs-target="#exampleModal-${character.id}">
                <div class="hero-card-image">
                    <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(fullName)}" onerror="this.onerror=null; this.src='https://placehold.co/300x400'">
                    <div class="hero-card-overlay">
                        <span class="hero-card-btn">Подробнее</span>
                    </div>
                </div>
                <div class="hero-card-content">
                    <h3 class="hero-card-title">${escapeHtml(name)}</h3>
                    <div class="hero-card-badge">
                        <i class="fas fa-shield-alt"></i> ${escapeHtml(character.race || 'Неизвестно')}
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Получить модальное окно персонажа с новым дизайном
 *
 * @param character
 * @returns {string}
 */
function getCharacterModal(character) {
    // Обработка изображения
    let imageUrl = character.thumbnail;
    if (imageUrl && imageUrl.includes('via.placeholder.com')) {
        // Оставляем как есть
    } else if (imageUrl && !imageUrl.startsWith('http')) {
        imageUrl = 'https://cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0/api/images/lg/' + character.id + '.jpg';
    }

    const safeName = escapeHtml(character.name || '');
    return `
        <div id="exampleModal-${character.id}"
             tabindex="-1"
             aria-labelledby="exampleModalLabel-${character.id}"
             class="modal fade"
             style="display: none;" 
             aria-hidden="true"
        >
            <div class="modal-dialog modal-dialog-centered modal-lg">
                <div class="hero-modal-content">
                    <div class="hero-modal-header">
                        <h5 class="hero-modal-title">
                            <i class="fas fa-star-of-life"></i> ${safeName}
                        </h5>
                        <button type="button"
                                data-bs-dismiss="modal"
                                aria-label="Close"
                                class="hero-modal-close"
                        >&times;</button>
                    </div>
                    <div class="hero-modal-body">
                        <div class="hero-modal-image">
                            <img src="${escapeHtml(imageUrl)}" alt="${safeName}" onerror="this.onerror=null; this.src='https://placehold.co/400x400'">
                        </div>
                        <div class="hero-modal-info">
                            <div class="hero-modal-badge">
                                <i class="fas fa-fist-raised"></i> Раса: ${escapeHtml(character.race || 'Неизвестно')}
                            </div>
                            <h6 class="hero-modal-subtitle">
                                <i class="fas fa-align-left"></i> Описание:
                            </h6>
                            <p class="hero-modal-description">${escapeHtml(character.description || 'Описание отсутствует')}</p>
                        </div>
                    </div>
                    <div class="hero-modal-footer">
                        <button type="button"
                                data-bs-dismiss="modal"
                                class="hero-modal-btn"
                        >
                            <i class="fas fa-times"></i> Закрыть
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * получим информацию о персонажах с API
 */
function fetchCharacters() {
    return fetch('https://cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0/api/all.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Ошибка загрузки данных');
            }
            return response.json();
        })
        .then(data => {
            const characters = data.map((hero, index) => ({
                id: index,
                name: hero.name,
                thumbnail: hero.images.xs,
                description: hero.biography.fullName || hero.biography.alterEgos || 'Информация о персонаже отсутствует',
                race: hero.appearance.race || 'Неизвестно'
            }));
            return characters;
        })
        .catch(error => {
            console.error('Ошибка при загрузке персонажей:', error);
            return [];
        });
}

/**
 * Получить массив карточек персонажей
 *
 * @param characters
 * @returns {Array}
 */
function getCharacterCards(characters) {
    const cards = [];

    if (!characters || !Array.isArray(characters)) {
        return cards;
    }

    for (let i = 0; i < characters.length; i++) {
        const cardHtml = getCharacterCard(characters[i]);
        cards.push(cardHtml);
    }

    return cards;
}

/**
 * Получить массив модальных окон персонажей
 *
 * @param characters
 * @returns {Array}
 */
function getCharacterModals(characters) {
    const modals = [];

    if (!characters || !Array.isArray(characters)) {
        return modals;
    }

    for (let i = 0; i < characters.length; i++) {
        const modalHtml = getCharacterModal(characters[i]);
        modals.push(modalHtml);
    }

    return modals;
}

/**
 * Показать лоадер
 */
function showLoader() {
    const characterCardBox = document.querySelector('#character-card-box');
    if (characterCardBox) {
        characterCardBox.innerHTML = `
            <div class="hero-loader-container">
                <div class="hero-loader">
                    <div class="hero-loader-spinner"></div>
                    <p style="color: white;">Загрузка персонажей...</p>
                </div>
            </div>
        `;
    }
}

/**
 * Основная функция запуска
 */
async function start() {
    const characterCardBox = document.querySelector('#character-card-box');
    const characterModalBox = document.querySelector('#character-modal-box');

    // Проверка наличия элементов в DOM
    if (!characterCardBox) {
        console.error('Элемент #character-card-box не найден');
        return;
    }

    if (!characterModalBox) {
        console.error('Элемент #character-modal-box не найден');
        return;
    }

    // Показываем лоадер
    showLoader();

    try {
        // Загружаем персонажей
        const characters = await fetchCharacters();

        // Проверяем, что персонажи загружены
        if (!characters || characters.length === 0) {
            characterCardBox.innerHTML = `
                <div class="col-12 text-center">
                    <p style="color: white; font-size: 1.2rem;">Нет данных о персонажах</p>
                </div>
            `;
            return;
        }

        // Генерируем карточки и модальные окна
        const cards = getCharacterCards(characters);
        const modals = getCharacterModals(characters);

        // Вставляем в DOM
        characterCardBox.innerHTML = cards.join('');
        characterModalBox.innerHTML = modals.join('');

        console.log(`Загружено ${characters.length} персонажей`);

    } catch (error) {
        console.error('Ошибка в start():', error);
        characterCardBox.innerHTML = `
            <div class="col-12 text-center">
                <p style="color: #e50914; font-size: 1.2rem;">Ошибка загрузки персонажей</p>
                <button onclick="start()" class="hero-modal-btn" style="margin-top: 10px;">Повторить</button>
            </div>
        `;
    }
}

// Добавляем стили для нового дизайна
const style = document.createElement('style');
style.textContent = `
    /* Современный дизайн карточек */
    .hero-card {
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
        border-radius: 20px;
        overflow: hidden;
        cursor: pointer;
        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        box-shadow: 0 10px 20px rgba(0,0,0,0.3);
        height: 100%;
        display: flex;
        flex-direction: column;
    }

    .hero-card:hover {
        transform: translateY(-12px) scale(1.02);
        box-shadow: 0 20px 40px rgba(229, 9, 20, 0.3);
    }

    .hero-card-image {
        position: relative;
        overflow: hidden;
        padding-top: 100%;
        background: linear-gradient(135deg, #2a2a3a, #1a1a2e);
    }

    .hero-card-image img {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.5s ease;
    }

    .hero-card:hover .hero-card-image img {
        transform: scale(1.1);
    }

    .hero-card-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(229, 9, 20, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s ease;
    }

    .hero-card:hover .hero-card-overlay {
        opacity: 1;
    }

    .hero-card-btn {
        background: white;
        color: #e50914;
        padding: 10px 20px;
        border-radius: 50px;
        font-weight: bold;
        font-size: 14px;
        transform: translateY(20px);
        transition: transform 0.3s ease;
        border: none;
        cursor: pointer;
    }

    .hero-card:hover .hero-card-btn {
        transform: translateY(0);
    }

    .hero-card-content {
        padding: 20px;
        text-align: center;
    }

    .hero-card-title {
        font-size: 1.2rem;
        font-weight: bold;
        color: #fff;
        margin: 0 0 10px 0;
        text-transform: uppercase;
        letter-spacing: 1px;
    }

    .hero-card-badge {
        display: inline-block;
        background: rgba(229, 9, 20, 0.2);
        color: #e50914;
        padding: 5px 12px;
        border-radius: 50px;
        font-size: 0.75rem;
        font-weight: 500;
    }

    /* Модальное окно */
    .hero-modal-content {
        background: linear-gradient(135deg, #1a1a2e 0%, #0f0f1a 100%);
        border-radius: 30px;
        overflow: hidden;
        border: 1px solid rgba(229, 9, 20, 0.3);
    }

    .hero-modal-header {
        background: linear-gradient(135deg, #e50914, #b0070f);
        padding: 20px 30px;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .hero-modal-title {
        font-size: 1.8rem;
        font-weight: bold;
        color: white;
        margin: 0;
        text-transform: uppercase;
    }

    .hero-modal-close {
        background: none;
        border: none;
        font-size: 2rem;
        color: white;
        cursor: pointer;
        transition: transform 0.3s ease;
    }

    .hero-modal-close:hover {
        transform: rotate(90deg);
    }

    .hero-modal-body {
        padding: 30px;
        display: flex;
        flex-wrap: wrap;
        gap: 30px;
    }

    .hero-modal-image {
        flex: 1;
        min-width: 200px;
    }

    .hero-modal-image img {
        width: 100%;
        border-radius: 20px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        border: 3px solid #e50914;
    }

    .hero-modal-info {
        flex: 2;
    }

    .hero-modal-badge {
        background: rgba(229, 9, 20, 0.2);
        color: #e50914;
        padding: 8px 16px;
        border-radius: 50px;
        display: inline-block;
        margin-bottom: 20px;
        font-size: 0.9rem;
    }

    .hero-modal-subtitle {
        color: #e50914;
        font-size: 1.2rem;
        margin: 15px 0 10px 0;
    }

    .hero-modal-description {
        color: #ccc;
        line-height: 1.6;
        font-size: 0.95rem;
    }

    .hero-modal-footer {
        padding: 20px 30px;
        text-align: right;
        border-top: 1px solid rgba(255,255,255,0.1);
    }

    .hero-modal-btn {
        background: linear-gradient(135deg, #e50914, #b0070f);
        color: white;
        border: none;
        padding: 10px 25px;
        border-radius: 50px;
        cursor: pointer;
        transition: all 0.3s ease;
        font-weight: bold;
    }

    .hero-modal-btn:hover {
        transform: scale(1.05);
        background: linear-gradient(135deg, #ff0a1a, #d00810);
    }

    /* Лоадер */
    .hero-loader-container {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 400px;
    }

    .hero-loader {
        text-align: center;
    }

    .hero-loader-spinner {
        width: 60px;
        height: 60px;
        border: 4px solid rgba(229, 9, 20, 0.2);
        border-top: 4px solid #e50914;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin: 0 auto 15px;
    }

    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }

    /* Адаптивность */
    @media (max-width: 768px) {
        .hero-modal-body {
            flex-direction: column;
        }
        .hero-modal-title {
            font-size: 1.3rem;
        }
        .hero-card-title {
            font-size: 1rem;
        }
    }

    @media (max-width: 576px) {
        .hero-card-title {
            font-size: 0.9rem;
        }
        .hero-card-badge {
            font-size: 0.65rem;
        }
    }
`;

// Добавляем стили и запускаем при загрузке страницы
document.head.appendChild(style);

// Автоматический запуск после загрузки DOM
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
} else {
    start();
}