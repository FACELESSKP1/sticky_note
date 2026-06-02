
// DOM Elements
const addNoteBtn = document.getElementById('add-note');
const notesContainer = document.getElementById('notes-container');
const searchInput = document.getElementById('search-notes');

// Load notes from localStorage on page load
document.addEventListener('DOMContentLoaded', () => {
    const savedNotes = JSON.parse(localStorage.getItem('notes')) || [];
    if (savedNotes.length === 0) {
        showEmptyState();
    } else {
        savedNotes.forEach(noteData => createNote(noteData.text, noteData.date));
    }
    setupDragAndDrop();
});

// Add new note when button is clicked
addNoteBtn.addEventListener('click', () => {
    createNote();
    hideEmptyState();
    setupDragAndDrop();
});

// Search functionality
searchInput.addEventListener('input', () => {
    const searchTerm = searchInput.value.toLowerCase();
    const notes = document.querySelectorAll('.note');

    notes.forEach(note => {
        const noteText = note.querySelector('.note-content').value.toLowerCase();
        if (noteText.includes(searchTerm)) {
            note.style.display = 'flex';
        } else {
            note.style.display = 'none';
        }
    });
});

// Function to create a new note
function createNote(text = '', date = null) {
    const now = new Date();
    const noteDate = date || now.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });

    const note = document.createElement('div');
    note.classList.add('note');
    note.draggable = true;

    // Create note header with date
    const noteHeader = document.createElement('div');
    noteHeader.classList.add('note-header');

    const dateElement = document.createElement('div');
    dateElement.classList.add('note-date');
    dateElement.textContent = noteDate;

    noteHeader.appendChild(dateElement);

    // Create textarea for note content
    const textarea = document.createElement('textarea');
    textarea.classList.add('note-content');
    textarea.placeholder = 'Write your note here...';
    textarea.value = text;

    // Save note to localStorage on every input
    textarea.addEventListener('input', () => {
        saveNotes();
    });

    // Create delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('delete-btn');
    deleteBtn.innerHTML = '&times;';
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        note.remove();
        saveNotes();
        if (document.querySelectorAll('.note').length === 0) {
            showEmptyState();
        }
    });

    // Add elements to note
    note.appendChild(noteHeader);
    note.appendChild(textarea);
    note.appendChild(deleteBtn);

    // Add to container
    notesContainer.appendChild(note);

    // Focus on new note
    if (text === '') {
        textarea.focus();
    }

    // Save to localStorage
    saveNotes();
}

// Save all notes to localStorage
function saveNotes() {
    const notes = [];
    document.querySelectorAll('.note').forEach(note => {
        const text = note.querySelector('.note-content').value;
        const date = note.querySelector('.note-date').textContent;
        notes.push({ text, date });
    });
    localStorage.setItem('notes', JSON.stringify(notes));
}

// Show empty state when no notes
function showEmptyState() {
    notesContainer.innerHTML = `
        <div class="empty-state">
          <div>📝</div>
          <h3>No notes yet!</h3>
          <p>Click "New Note" to create your first sticky note</p>
        </div>
      `;
}

// Hide empty state
function hideEmptyState() {
    const emptyState = document.querySelector('.empty-state');
    if (emptyState) {
        emptyState.remove();
    }
}

// Setup drag and drop functionality
function setupDragAndDrop() {
    const notes = document.querySelectorAll('.note');

    notes.forEach(note => {
        note.addEventListener('dragstart', handleDragStart);
        note.addEventListener('dragover', handleDragOver);
        note.addEventListener('drop', handleDrop);
        note.addEventListener('dragend', handleDragEnd);
    });
}

let draggedNote = null;

function handleDragStart(e) {
    draggedNote = this;
    setTimeout(() => {
        this.style.opacity = '0.5';
    }, 0);
}

function handleDragOver(e) {
    e.preventDefault();
    this.style.border = '2px dashed #94a3b8';
}

function handleDrop(e) {
    e.preventDefault();
    this.style.border = '';

    if (draggedNote !== this) {
        const parent = notesContainer;
        const notes = Array.from(parent.children);
        const draggedIndex = notes.indexOf(draggedNote);
        const targetIndex = notes.indexOf(this);

        if (draggedIndex < targetIndex) {
            parent.insertBefore(draggedNote, this.nextSibling);
        } else {
            parent.insertBefore(draggedNote, this);
        }
    }

    saveNotes();
}

function handleDragEnd() {
    this.style.opacity = '1';
    this.style.border = '';
}