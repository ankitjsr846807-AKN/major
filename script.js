const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const resultsEl = document.getElementById('results');
const suggestionsEl = document.getElementById('suggestions');
const welcomeEl = document.getElementById('welcome');

const API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en';

// Event listeners
searchBtn.addEventListener('click', searchWord);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchWord();
});

async function searchWord() {
    const word = searchInput.value.trim().toLowerCase();
    
    if (!word) {
        showError('Please enter a word');
        return;
    }

    hideAll();
    showLoading();

    try {
        const response = await fetch(`${API_URL}/${word}`);
        
        if (!response.ok) {
            if (response.status === 404) {
                showError(`Word "${word}" not found`);
                showSuggestions(word);
            } else {
                showError('Error fetching data. Please try again.');
            }
            return;
        }

        const data = await response.json();
        displayWord(data[0]);
        hideWelcome();

    } catch (error) {
        console.error('Error:', error);
        showError('Network error. Please check your connection.');
    }
}

function displayWord(wordData) {
    hideLoading();
    resultsEl.classList.remove('hidden');

    // Word title and phonetic
    document.getElementById('wordTitle').textContent = wordData.word;
    
    const phoneticText = wordData.phonetic || 
        (wordData.phonetics && wordData.phonetics[0]?.text) || '';
    
    const phoneticEl = document.getElementById('wordPhonetic');
    phoneticEl.textContent = phoneticText;

    // Audio button
    const audioBtn = document.getElementById('audioBtn');
    const audioUrl = wordData.phonetics?.find(p => p.audio)?.audio;
    
    if (audioUrl) {
        audioBtn.classList.remove('hidden');
        audioBtn.onclick = () => {
            const audio = new Audio(audioUrl);
            audio.play().catch(() => {
                showError('Could not play audio');
            });
        };
    } else {
        audioBtn.classList.add('hidden');
    }

    // Meanings
    const meaningsEl = document.getElementById('meanings');
    meaningsEl.innerHTML = '';

    wordData.meanings.forEach(meaning => {
        const meaningEl = document.createElement('div');
        meaningEl.className = 'meaning';

        // Part of speech
        const partOfSpeechEl = document.createElement('div');
        partOfSpeechEl.className = 'part-of-speech';
        partOfSpeechEl.innerHTML = `<h3>${meaning.partOfSpeech}</h3>`;
        meaningEl.appendChild(partOfSpeechEl);

        // Definitions
        const definitionsEl = document.createElement('div');
        definitionsEl.className = 'definitions';
        
        definitionsEl.innerHTML = '<p style="color: #999; font-size: 0.9em; margin-bottom: 15px;">Meaning</p>';

        meaning.definitions.forEach((def, index) => {
            const defEl = document.createElement('div');
            defEl.className = 'definition-item';
            
            let defHtml = `<p><strong>${index + 1}.</strong> ${def.definition}</p>`;
            
            if (def.example) {
                defHtml += `<p class="example">"${def.example}"</p>`;
            }

            if (def.synonyms && def.synonyms.length > 0) {
                defHtml += `<div class="synonyms"><strong>Synonyms:</strong> ${def.synonyms.join(', ')}</div>`;
            }

            defEl.innerHTML = defHtml;
            definitionsEl.appendChild(defEl);
        });

        meaningEl.appendChild(definitionsEl);

        // Synonyms at meaning level
        if (meaning.synonyms && meaning.synonyms.length > 0) {
            const synsEl = document.createElement('div');
            synsEl.className = 'synonyms';
            synsEl.innerHTML = '<strong>Synonyms:</strong>';
            
            const synList = document.createElement('div');
            synList.className = 'synonym-list';
            
            meaning.synonyms.slice(0, 5).forEach(syn => {
                const tag = document.createElement('span');
                tag.className = 'synonym-tag';
                tag.textContent = syn;
                tag.style.cursor = 'pointer';
                tag.onclick = () => {
                    searchInput.value = syn;
                    searchWord();
                };
                synList.appendChild(tag);
            });
            
            synsEl.appendChild(synList);
            meaningEl.appendChild(synsEl);
        }

        // Antonyms
        if (meaning.antonyms && meaning.antonyms.length > 0) {
            const antEl = document.createElement('div');
            antEl.className = 'antonyms';
            antEl.innerHTML = '<strong>Antonyms:</strong>';
            
            const antList = document.createElement('div');
            antList.className = 'antonym-list';
            
            meaning.antonyms.forEach(ant => {
                const tag = document.createElement('span');
                tag.className = 'antonym-tag';
                tag.textContent = ant;
                tag.style.cursor = 'pointer';
                tag.onclick = () => {
                    searchInput.value = ant;
                    searchWord();
                };
                antList.appendChild(tag);
            });
            
            antEl.appendChild(antList);
            meaningEl.appendChild(antEl);
        }

        meaningsEl.appendChild(meaningEl);
    });

    // Source URL
    const sourceSection = document.getElementById('sourceSection');
    const sourceLink = document.getElementById('sourceLink');
    
    if (wordData.sourceUrls && wordData.sourceUrls.length > 0) {
        sourceSection.classList.remove('hidden');
        sourceLink.href = wordData.sourceUrls[0];
        sourceLink.textContent = wordData.sourceUrls[0];
    } else {
        sourceSection.classList.add('hidden');
    }
}

function showSuggestions(word) {
    // Try to get suggestions from a similar word search
    // For now, suggest common similar words
    const suggestions = [
        'similar',
        'search',
        'define',
        'meaning',
        'word'
    ];

    suggestionsEl.classList.remove('hidden');
    const suggestionsList = document.getElementById('suggestionsList');
    suggestionsList.innerHTML = '';

    suggestions.forEach(suggestion => {
        const tag = document.createElement('span');
        tag.className = 'suggestion-word';
        tag.textContent = suggestion;
        tag.onclick = () => {
            searchInput.value = suggestion;
            searchWord();
        };
        suggestionsList.appendChild(tag);
    });
}

function hideWelcome() {
    welcomeEl.classList.add('hidden');
}

function hideAll() {
    resultsEl.classList.add('hidden');
    loadingEl.classList.add('hidden');
    errorEl.classList.add('hidden');
    suggestionsEl.classList.add('hidden');
}

function showLoading() {
    loadingEl.classList.remove('hidden');
}

function showError(message) {
    hideAll();
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
}

// Allow searching by clicking on related words
function makeWordClickable(word) {
    searchInput.value = word;
    searchWord();
}
