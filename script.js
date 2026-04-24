// script.js

// 상태 관리
let notes = JSON.parse(localStorage.getItem('memos')) || [];
let activeNoteId = null;
let searchQuery = '';

// DOM 요소
const noteListEl = document.getElementById('note-list');
const addNoteBtn = document.getElementById('add-note-btn');
const emptyStateAddBtn = document.getElementById('empty-state-add-btn');
const searchInput = document.getElementById('search-input');
const deleteNoteBtn = document.getElementById('delete-note-btn');

const editorEmptyState = document.getElementById('editor-empty-state');
const editorActiveState = document.getElementById('editor-active-state');
const noteTitleInput = document.getElementById('note-title-input');
const noteContentInput = document.getElementById('note-content-input');
const editorDate = document.getElementById('editor-date');

// 초기화
function init() {
    // Lucide 아이콘 렌더링
    lucide.createIcons();
    
    // 이벤트 리스너 등록
    addNoteBtn.addEventListener('click', createNote);
    emptyStateAddBtn.addEventListener('click', createNote);
    deleteNoteBtn.addEventListener('click', deleteNote);
    
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderNotes();
    });

    noteTitleInput.addEventListener('input', handleNoteEdit);
    noteContentInput.addEventListener('input', handleNoteEdit);

    // 첫 렌더링
    renderNotes();
    updateEditorView();
}

// 노트 생성
function createNote() {
    const newNote = {
        id: Date.now().toString(),
        title: '',
        content: '',
        timestamp: Date.now()
    };
    
    notes.unshift(newNote); // 배열의 맨 앞에 추가
    activeNoteId = newNote.id;
    
    saveNotes();
    renderNotes();
    updateEditorView();
    
    // 제목 입력창으로 포커스
    setTimeout(() => noteTitleInput.focus(), 10);
}

// 노트 삭제
function deleteNote() {
    if (!activeNoteId) return;
    
    if (confirm('이 메모를 삭제하시겠습니까?')) {
        notes = notes.filter(note => note.id !== activeNoteId);
        activeNoteId = null;
        
        saveNotes();
        renderNotes();
        updateEditorView();
    }
}

// 노트 편집 핸들러
function handleNoteEdit() {
    if (!activeNoteId) return;
    
    const activeNote = notes.find(n => n.id === activeNoteId);
    if (activeNote) {
        activeNote.title = noteTitleInput.value;
        activeNote.content = noteContentInput.value;
        activeNote.timestamp = Date.now();
        
        // 목록에서 맨 위로 올리기
        notes = [activeNote, ...notes.filter(n => n.id !== activeNoteId)];
        
        saveNotes();
        renderNotes();
        
        // 날짜 업데이트
        editorDate.textContent = `마지막 수정: ${formatDate(activeNote.timestamp)}`;
    }
}

// 로컬 스토리지에 저장
function saveNotes() {
    localStorage.setItem('memos', JSON.stringify(notes));
}

// 날짜 포맷팅
function formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    // 오늘이면 시간만, 아니면 날짜
    if (diff < 1000 * 60 * 60 * 24 && now.getDate() === date.getDate()) {
        return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' });
}

// 메모 목록 렌더링
function renderNotes() {
    noteListEl.innerHTML = '';
    
    const filteredNotes = notes.filter(note => 
        note.title.toLowerCase().includes(searchQuery) || 
        note.content.toLowerCase().includes(searchQuery)
    );
    
    if (filteredNotes.length === 0) {
        noteListEl.innerHTML = `
            <div style="text-align: center; color: var(--text-muted); padding: 20px; font-size: 0.9rem;">
                ${searchQuery ? '검색 결과가 없습니다.' : '메모가 없습니다.'}
            </div>
        `;
        return;
    }
    
    filteredNotes.forEach(note => {
        const noteEl = document.createElement('div');
        noteEl.className = `note-item ${note.id === activeNoteId ? 'active' : ''}`;
        
        const displayTitle = note.title.trim() === '' ? '제목 없는 메모' : note.title;
        const displayContent = note.content.trim() === '' ? '내용이 없습니다' : note.content;
        
        noteEl.innerHTML = `
            <div class="note-item-title">${displayTitle}</div>
            <div class="note-item-preview">${displayContent}</div>
            <div class="note-item-date">${formatDate(note.timestamp)}</div>
        `;
        
        noteEl.addEventListener('click', () => {
            activeNoteId = note.id;
            renderNotes();
            updateEditorView();
        });
        
        noteListEl.appendChild(document.createElement('div')); // Divider? No, handled by css margin
        noteListEl.appendChild(noteEl);
    });
}

// 에디터 뷰 업데이트
function updateEditorView() {
    if (activeNoteId) {
        const activeNote = notes.find(n => n.id === activeNoteId);
        
        if (activeNote) {
            editorEmptyState.classList.add('hidden');
            editorActiveState.classList.remove('hidden');
            
            noteTitleInput.value = activeNote.title;
            noteContentInput.value = activeNote.content;
            editorDate.textContent = `마지막 수정: ${formatDate(activeNote.timestamp)}`;
            return;
        }
    }
    
    // 선택된 노트가 없거나 못 찾은 경우
    editorEmptyState.classList.remove('hidden');
    editorActiveState.classList.add('hidden');
    noteTitleInput.value = '';
    noteContentInput.value = '';
}

// 앱 시작
document.addEventListener('DOMContentLoaded', init);
