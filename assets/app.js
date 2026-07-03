


const linkHome = document.getElementById('link-home');
const linkSearch = document.getElementById('link-search');
const linkFav = document.getElementById('link-fav');
const navBtnSearch = document.getElementById('nav-btn-search');
const navBtnFav = document.getElementById('nav-btn-fav');
const ctaSearch = document.getElementById('cta-search');
const ctaFav = document.getElementById('cta-fav');

const viewHome = document.getElementById('home-view');
const viewSearch = document.getElementById('search-view');
const viewFav = document.getElementById('fav-view');


function switchView(targetView) {
    
    viewHome.classList.remove('active');
    viewSearch.classList.remove('active');
    viewFav.classList.remove('active');
    
    
    targetView.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}


linkHome.addEventListener('click', (e) => { e.preventDefault(); switchView(viewHome); });

const triggerSearchView = (e) => { e.preventDefault(); switchView(viewSearch); };
linkSearch.addEventListener('click', triggerSearchView);
navBtnSearch.addEventListener('click', triggerSearchView);
ctaSearch.addEventListener('click', triggerSearchView);

const triggerFavView = (e) => { 
    e.preventDefault(); 
    renderFavorites(); 
    switchView(viewFav); 
};
linkFav.addEventListener('click', triggerFavView);
navBtnFav.addEventListener('click', triggerFavView);
ctaFav.addEventListener('click', triggerFavView);




const inputSearch = document.getElementById('input-search');
const btnSearch = document.getElementById('btn-search');
const errorMsg = document.getElementById('error-msg');
const resultsGrid = document.getElementById('results-grid');

btnSearch.addEventListener('click', () => {
    const term = inputSearch.value.trim();
    
    if (term === "") {
        errorMsg.textContent = "Erro: O campo de busca não pode estar vazio.";
        resultsGrid.innerHTML = "";
        return;
    }
    
    if (term.length < 3) {
        errorMsg.textContent = "Erro: Digite pelo menos 3 caracteres para buscar.";
        resultsGrid.innerHTML = "";
        return;
    }

    errorMsg.textContent = "";
    fetchiTunesData(term);
});

// Suporte para buscar pressionando a tecla Enter
inputSearch.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        btnSearch.click();
    }
});

async function fetchiTunesData(term) {
    resultsGrid.innerHTML = "<p class='loading'>Buscando mídias no iTunes...</p>"; 
    
    try {
        const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&limit=24`);
        const data = await response.json();
        
        if (data.results.length === 0) {
            resultsGrid.innerHTML = "<p>Nenhum resultado encontrado para esta pesquisa.</p>";
            return;
        }
        
        renderResults(data.results, resultsGrid);
    } catch (error) {
        console.error("Erro ao buscar na API:", error);
        errorMsg.textContent = "Erro de conexão com a API da Apple.";
        resultsGrid.innerHTML = "";
    }
}



function renderResults(items, container, isFavoriteView = false) {
    container.innerHTML = ""; 
    
    items.forEach(item => {
        const id = item.trackId || item.collectionId;
        const name = item.trackName || item.collectionName || "Sem Título";
        const image = item.artworkUrl100 || 'https://via.placeholder.com/100';
        const type = item.kind || item.wrapperType || "Mídia";

        const card = document.createElement('div');
        card.classList.add('card');
        
        let btnHTML = isFavoriteView 
            ? `<button class="btn-fav btn-remove" onclick="removeFavorite('${id}')">Remover</button>`
            : `<button class="btn-fav" onclick="addFavorite('${id}', '${name.replace(/'/g, "\\'")}', '${image}', '${type}')">Favoritar</button>`;

        card.innerHTML = `
            <img src="${image}" alt="${name}">
            <h4 title="${name}">${name}</h4>
            <p>${type}</p>
            ${btnHTML}
        `;
        
        container.appendChild(card);
    });
}



function getFavorites() {
    const favs = localStorage.getItem('apple_favorites');
    return favs ? JSON.parse(favs) : [];
}

function addFavorite(id, name, image, type) {
    const favs = getFavorites();
    const exists = favs.find(item => item.trackId == id);
    
    if (!exists) {
        favs.push({
            trackId: id,
            trackName: name,
            artworkUrl100: image,
            kind: type
        });
        localStorage.setItem('apple_favorites', JSON.stringify(favs));
        alert('Adicionado aos favoritos!');
    } else {
        alert('Este item já está nos seus favoritos.');
    }
}

function removeFavorite(id) {
    let favs = getFavorites();
    favs = favs.filter(item => item.trackId != id);
    localStorage.setItem('apple_favorites', JSON.stringify(favs));
    renderFavorites();
}

function renderFavorites() {
    const favs = getFavorites();
    const favContainer = document.getElementById('favorites-grid');
    
    if (favs.length === 0) {
        favContainer.innerHTML = "<p>Você ainda não possui favoritos salvos.</p>";
    } else {
        renderResults(favs, favContainer, true);
    }
}