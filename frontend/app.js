/**
 * ============================================================================
 * TODO APP - FRONTEND JAVASCRIPT
 * ============================================================================
 * 
 * This file handles all the interactive functionality of our todo application.
 * It communicates with the Flask backend API to create, read, update, and 
 * delete todos, and updates the user interface accordingly.
 * 
 * KEY CONCEPTS COVERED:
 * - API Communication using Fetch API
 * - Async/Await for handling asynchronous operations
 * - DOM Manipulation to update the user interface
 * - Error Handling to provide good user experience
 * - Event Handling for user interactions
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

/**
 * API_BASE_URL: The base URL where our Flask backend is running
 * 
 * We use port 5001 because port 5000 conflicts with macOS AirPlay Receiver.
 * All API endpoints will be prefixed with this URL.
 * 
 * Example: To get all todos, we'll call: http://localhost:5001/api/todos
 */
const API_BASE_URL = 'http://localhost:5001/api';

// ============================================================================
// DOM ELEMENT REFERENCES
// ============================================================================

/**
 * We store references to HTML elements that we'll need to interact with.
 * This is more efficient than searching for them every time we need them.
 * 
 * Think of these as "shortcuts" to specific parts of our webpage.
 */

// Form elements - for adding new todos
const todoForm = document.getElementById('todo-form');
const todoTitleInput = document.getElementById('todo-title');
const todoDescriptionInput = document.getElementById('todo-description');

// Display elements - for showing todos and messages
const todoList = document.getElementById('todo-list');
const loadingElement = document.getElementById('loading');
const errorMessageElement = document.getElementById('error-message');
const emptyStateElement = document.getElementById('empty-state');

// Statistics elements - for showing counts
const totalCountElement = document.getElementById('total-count');
const activeCountElement = document.getElementById('active-count');
const completedCountElement = document.getElementById('completed-count');

// ============================================================================
// APPLICATION STATE
// ============================================================================

/**
 * STATE: This is where we store the current data of our application
 * 
 * 'todos' is an array that holds all our todo items. We keep a copy here
 * so we don't have to fetch from the server every time we need to display them.
 * 
 * This is called "client-side state management" - keeping track of data
 * on the user's browser rather than constantly asking the server.
 */
let todos = [];

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * init(): The starting point of our application
 * 
 * This function runs when the page loads. It:
 * 1. Loads all existing todos from the server
 * 2. Sets up event listeners to respond to user actions
 * 
 * Think of this as the "setup" or "bootstrap" function.
 */
function init() {
    // Load todos from the backend when the page first loads
    loadTodos();
    
    // Listen for form submission (when user clicks "Add Todo" button)
    // When the form is submitted, run the handleAddTodo function
    todoForm.addEventListener('submit', handleAddTodo);
}

// ============================================================================
// UI STATE MANAGEMENT FUNCTIONS
// ============================================================================

/**
 * showLoading(): Display a loading spinner
 * 
 * We show this when we're waiting for the server to respond.
 * It gives users visual feedback that something is happening.
 * 
 * We hide other elements to avoid confusion (you can't see todos while loading).
 */
function showLoading() {
    loadingElement.style.display = 'block';
    errorMessageElement.style.display = 'none';
    emptyStateElement.style.display = 'none';
    todoList.style.display = 'none';
}

/**
 * hideLoading(): Hide the loading spinner
 * 
 * Called when the server has responded and we're ready to show content.
 */
function hideLoading() {
    loadingElement.style.display = 'none';
}

/**
 * showError(): Display an error message to the user
 * 
 * @param {string} message - The error message to display
 * 
 * When something goes wrong (server is down, network error, etc.),
 * we show a friendly error message instead of letting the app break silently.
 * 
 * The setTimeout automatically hides the error after 5 seconds.
 */
function showError(message) {
    errorMessageElement.textContent = `❌ Error: ${message}`;
    errorMessageElement.style.display = 'block';
    
    // Automatically hide the error message after 5 seconds (5000 milliseconds)
    setTimeout(() => {
        errorMessageElement.style.display = 'none';
    }, 5000);
}

/**
 * updateStats(): Update the statistics display
 * 
 * This function counts:
 * - Total todos
 * - Active (not completed) todos
 * - Completed todos
 * 
 * And updates the numbers shown in the UI.
 * 
 * We use the filter() method to count completed todos:
 * - filter() creates a new array with only items that match a condition
 * - The condition is: todo.completed === true
 * - We then get the length of that filtered array
 */
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const active = total - completed;
    
    // Update the text content of each stat element
    totalCountElement.textContent = total;
    activeCountElement.textContent = active;
    completedCountElement.textContent = completed;
}

/**
 * formatDate(): Convert a date string into a human-readable format
 * 
 * @param {string} dateString - ISO date string from the server
 * @returns {string} - Human-readable date like "2 mins ago" or "Jan 15"
 * 
 * Instead of showing "2024-01-15T10:30:00", we show "2 hours ago".
 * This is more user-friendly and easier to understand at a glance.
 * 
 * HOW IT WORKS:
 * 1. Calculate the difference between now and the todo's creation time
 * 2. Convert that difference to minutes, hours, or days
 * 3. Return an appropriate string based on how long ago it was
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    
    // Calculate difference in milliseconds
    const diffMs = now - date;
    
    // Convert milliseconds to different units
    const diffMins = Math.floor(diffMs / 60000);      // 60,000 ms = 1 minute
    const diffHours = Math.floor(diffMs / 3600000);   // 3,600,000 ms = 1 hour
    const diffDays = Math.floor(diffMs / 86400000);   // 86,400,000 ms = 1 day
    
    // Return appropriate format based on how long ago
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    // For older dates, show the actual date
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined 
    });
}

/**
 * escapeHtml(): Prevent XSS (Cross-Site Scripting) attacks
 * 
 * @param {string} text - User-provided text that might contain HTML
 * @returns {string} - Safe text with HTML characters escaped
 * 
 * SECURITY CONCEPT:
 * If a user enters "<script>alert('hack')</script>" as a todo title,
 * we don't want that script to actually run! This function converts
 * special HTML characters into safe text.
 * 
 * HOW IT WORKS:
 * 1. Create a temporary div element
 * 2. Set its textContent (which automatically escapes HTML)
 * 3. Return the escaped innerHTML
 * 
 * Example: "<script>" becomes "<script>" which displays as text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================================================
// DOM MANIPULATION FUNCTIONS
// ============================================================================

/**
 * createTodoElement(): Create HTML for a single todo item
 * 
 * @param {Object} todo - A todo object from the server
 * @returns {HTMLElement} - A list item element ready to be added to the DOM
 * 
 * This function takes a todo object (with id, title, description, etc.)
 * and creates the HTML structure to display it on the page.
 * 
 * We use template literals (backticks) to create HTML strings.
 * The ${} syntax lets us insert JavaScript values into the string.
 */
function createTodoElement(todo) {
    // Create a new list item element
    const li = document.createElement('li');
    
    // Add CSS classes for styling
    // If the todo is completed, add the 'completed' class for different styling
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    
    // Store the todo's ID as a data attribute for easy reference later
    li.dataset.id = todo.id;
    
    // Build the HTML structure using a template literal
    // Note: We use escapeHtml() to prevent XSS attacks
    li.innerHTML = `
        <div class="todo-content">
            <input 
                type="checkbox" 
                class="todo-checkbox" 
                ${todo.completed ? 'checked' : ''}
                onchange="handleToggleTodo(${todo.id}, this.checked)"
            >
            <div class="todo-text">
                <div class="todo-title">${escapeHtml(todo.title)}</div>
                ${todo.description ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` : ''}
            </div>
        </div>
        <div class="todo-meta">
            <span class="todo-date">${formatDate(todo.created_at)}</span>
            <div class="todo-actions">
                <button 
                    class="btn btn-small btn-danger" 
                    onclick="handleDeleteTodo(${todo.id})"
                >
                    🗑️ Delete
                </button>
            </div>
        </div>
    `;
    
    return li;
}

/**
 * renderTodos(): Display all todos on the page
 * 
 * This is the main function that updates what the user sees.
 * It takes our 'todos' array and creates HTML elements for each one.
 * 
 * PROCESS:
 * 1. Clear any existing todos from the display
 * 2. Check if we have any todos
 * 3. If no todos, show the empty state message
 * 4. If we have todos, create and display each one
 * 5. Update the statistics
 */
function renderTodos() {
    // Clear the list (remove all existing todo elements)
    todoList.innerHTML = '';
    
    // If there are no todos, show the empty state
    if (todos.length === 0) {
        emptyStateElement.style.display = 'block';
        todoList.style.display = 'none';
        return; // Exit the function early
    }
    
    // We have todos, so hide empty state and show the list
    emptyStateElement.style.display = 'none';
    todoList.style.display = 'flex';
    
    // Loop through each todo and create its HTML element
    // forEach() runs a function for each item in the array
    todos.forEach(todo => {
        const todoElement = createTodoElement(todo);
        todoList.appendChild(todoElement); // Add it to the page
    });
    
    // Update the statistics display
    updateStats();
}

// ============================================================================
// API COMMUNICATION FUNCTIONS
// ============================================================================

/**
 * loadTodos(): Fetch all todos from the server
 * 
 * ASYNC/AWAIT EXPLANATION:
 * - 'async' keyword: Marks this function as asynchronous
 * - 'await' keyword: Pauses execution until a Promise resolves
 * 
 * WHY USE ASYNC/AWAIT?
 * Network requests take time. We don't want to freeze the entire page
 * while waiting for the server. Async/await lets us write asynchronous
 * code that looks like synchronous code, making it easier to read.
 * 
 * FETCH API:
 * fetch() is the modern way to make HTTP requests in JavaScript.
 * It returns a Promise that resolves to the server's response.
 * 
 * ERROR HANDLING:
 * We use try/catch to handle errors gracefully. If anything goes wrong
 * (network error, server error, etc.), we catch it and show a message
 * instead of letting the app crash.
 */
async function loadTodos() {
    // Show loading spinner while we wait for the server
    showLoading();
    
    try {
        // STEP 1: Make a GET request to the server
        // 'await' pauses here until the server responds
        const response = await fetch(`${API_BASE_URL}/todos`);
        
        // STEP 2: Parse the JSON response
        // The server sends JSON, we convert it to a JavaScript object
        const result = await response.json();
        
        // STEP 3: Check if the request was successful
        // HTTP status codes: 200-299 are success, 400+ are errors
        if (!response.ok) {
            throw new Error(result.error || 'Failed to load todos');
        }
        
        // STEP 4: Check if our API returned success
        // Our API always returns {success: true/false, data: ..., error: ...}
        if (result.success) {
            // Update our local state with the todos from the server
            todos = result.data;
            // Display the todos on the page
            renderTodos();
        } else {
            throw new Error(result.error || 'Failed to load todos');
        }
        
    } catch (error) {
        // If anything goes wrong, we end up here
        console.error('Error loading todos:', error);
        
        // Show a user-friendly error message
        showError(error.message || 'Failed to connect to server. Make sure the backend is running on port 5001.');
        
        // Show empty state so the page doesn't look broken
        emptyStateElement.style.display = 'block';
        
    } finally {
        // 'finally' always runs, whether we succeeded or failed
        // Hide the loading spinner
        hideLoading();
    }
}

/**
 * handleAddTodo(): Create a new todo
 * 
 * @param {Event} event - The form submission event
 * 
 * This function is called when the user submits the "Add Todo" form.
 * 
 * PROCESS:
 * 1. Prevent the default form submission (which would reload the page)
 * 2. Get the values from the input fields
 * 3. Validate the input
 * 4. Send a POST request to the server with the new todo data
 * 5. If successful, add the new todo to our list and update the display
 * 6. Clear the form so the user can add another todo
 * 
 * HTTP POST REQUEST:
 * POST is used to create new resources. We send the todo data in the
 * request body as JSON.
 */
async function handleAddTodo(event) {
    // Prevent the form from submitting normally (which would reload the page)
    event.preventDefault();
    
    // Get the values from the input fields and remove extra whitespace
    const title = todoTitleInput.value.trim();
    const description = todoDescriptionInput.value.trim();
    
    // Validate: Make sure the user entered a title
    if (!title) {
        showError('Please enter a todo title');
        return; // Exit early if validation fails
    }
    
    try {
        // STEP 1: Make a POST request to create a new todo
        const response = await fetch(`${API_BASE_URL}/todos`, {
            method: 'POST', // POST = create new resource
            headers: {
                // Tell the server we're sending JSON data
                'Content-Type': 'application/json',
            },
            // Convert our JavaScript object to a JSON string
            body: JSON.stringify({ title, description }),
        });
        
        // STEP 2: Parse the server's response
        const result = await response.json();
        
        // STEP 3: Check for errors
        if (!response.ok) {
            throw new Error(result.error || 'Failed to create todo');
        }
        
        // STEP 4: If successful, update our UI
        if (result.success) {
            // Add the new todo to the BEGINNING of our array
            // unshift() adds to the start, so new todos appear at the top
            todos.unshift(result.data);
            
            // Update the display
            renderTodos();
            
            // Clear the form inputs
            todoTitleInput.value = '';
            todoDescriptionInput.value = '';
            
            // Put focus back on the title input for easy adding of more todos
            todoTitleInput.focus();
        } else {
            throw new Error(result.error || 'Failed to create todo');
        }
        
    } catch (error) {
        // Handle any errors
        console.error('Error creating todo:', error);
        showError(error.message || 'Failed to create todo');
    }
}

/**
 * handleToggleTodo(): Toggle a todo's completion status
 * 
 * @param {number} todoId - The ID of the todo to toggle
 * @param {boolean} completed - The new completion status
 * 
 * This function is called when the user clicks a todo's checkbox.
 * 
 * HTTP PUT REQUEST:
 * PUT is used to update existing resources. We send the updated data
 * to the server, which saves it to the database.
 * 
 * OPTIMISTIC VS PESSIMISTIC UPDATES:
 * We use a "pessimistic" approach: wait for server confirmation before
 * updating the UI. An "optimistic" approach would update the UI immediately
 * and revert if the server request fails.
 */
async function handleToggleTodo(todoId, completed) {
    try {
        // STEP 1: Send a PUT request to update the todo
        const response = await fetch(`${API_BASE_URL}/todos/${todoId}`, {
            method: 'PUT', // PUT = update existing resource
            headers: {
                'Content-Type': 'application/json',
            },
            // Send the new completion status
            body: JSON.stringify({ completed }),
        });
        
        // STEP 2: Parse the response
        const result = await response.json();
        
        // STEP 3: Check for errors
        if (!response.ok) {
            throw new Error(result.error || 'Failed to update todo');
        }
        
        // STEP 4: Update our local state with the updated todo
        if (result.success) {
            // Find the todo in our array
            const todoIndex = todos.findIndex(t => t.id === todoId);
            
            if (todoIndex !== -1) {
                // Replace the old todo with the updated one from the server
                todos[todoIndex] = result.data;
                // Re-render to show the changes
                renderTodos();
            }
        } else {
            throw new Error(result.error || 'Failed to update todo');
        }
        
    } catch (error) {
        // Handle errors
        console.error('Error updating todo:', error);
        showError(error.message || 'Failed to update todo');
        
        // Reload todos from server to reset the state
        // This ensures our UI matches what's actually in the database
        loadTodos();
    }
}

/**
 * handleDeleteTodo(): Delete a todo
 * 
 * @param {number} todoId - The ID of the todo to delete
 * 
 * This function is called when the user clicks the delete button.
 * 
 * HTTP DELETE REQUEST:
 * DELETE is used to remove resources. We send the ID of the todo
 * we want to delete.
 * 
 * USER CONFIRMATION:
 * We use confirm() to ask the user if they're sure. This prevents
 * accidental deletions.
 */
async function handleDeleteTodo(todoId) {
    // Ask for confirmation before deleting
    // confirm() shows a browser dialog with OK and Cancel buttons
    if (!confirm('Are you sure you want to delete this todo?')) {
        return; // User clicked Cancel, so exit without deleting
    }
    
    try {
        // STEP 1: Send a DELETE request
        const response = await fetch(`${API_BASE_URL}/todos/${todoId}`, {
            method: 'DELETE', // DELETE = remove resource
        });
        
        // STEP 2: Parse the response
        const result = await response.json();
        
        // STEP 3: Check for errors
        if (!response.ok) {
            throw new Error(result.error || 'Failed to delete todo');
        }
        
        // STEP 4: Remove the todo from our local state
        if (result.success) {
            // filter() creates a new array without the deleted todo
            // It keeps all todos where the ID doesn't match the deleted one
            todos = todos.filter(t => t.id !== todoId);
            
            // Update the display
            renderTodos();
        } else {
            throw new Error(result.error || 'Failed to delete todo');
        }
        
    } catch (error) {
        // Handle errors
        console.error('Error deleting todo:', error);
        showError(error.message || 'Failed to delete todo');
    }
}

// ============================================================================
// GLOBAL FUNCTION EXPOSURE
// ============================================================================

/**
 * Make functions globally accessible
 * 
 * WHY DO WE DO THIS?
 * We use inline event handlers in our HTML (onclick="handleDeleteTodo(...)").
 * For these to work, the functions need to be accessible from the global scope.
 * 
 * By attaching them to the 'window' object, we make them globally available.
 * 
 * ALTERNATIVE APPROACH:
 * We could use addEventListener() instead of inline handlers, which would
 * be more modern and wouldn't require global functions. But inline handlers
 * are simpler for beginners to understand.
 */
window.handleToggleTodo = handleToggleTodo;
window.handleDeleteTodo = handleDeleteTodo;

// ============================================================================
// APPLICATION STARTUP
// ============================================================================

/**
 * Start the application when the page is ready
 * 
 * DOCUMENT READY CHECK:
 * We need to wait until the HTML is fully loaded before we try to
 * access DOM elements. Otherwise, we might try to get an element
 * that doesn't exist yet!
 * 
 * If the document is still loading, we wait for the 'DOMContentLoaded' event.
 * If it's already loaded, we can start immediately.
 */
if (document.readyState === 'loading') {
    // HTML is still loading, so wait for it to finish
    document.addEventListener('DOMContentLoaded', init);
} else {
    // HTML is already loaded, start immediately
    init();
}

/**
 * ============================================================================
 * SUMMARY OF KEY CONCEPTS
 * ============================================================================
 * 
 * 1. ASYNC/AWAIT:
 *    - Used for handling asynchronous operations (like API calls)
 *    - Makes asynchronous code look synchronous and easier to read
 *    - 'await' pauses execution until a Promise resolves
 * 
 * 2. FETCH API:
 *    - Modern way to make HTTP requests
 *    - Returns Promises that resolve to Response objects
 *    - Supports all HTTP methods (GET, POST, PUT, DELETE)
 * 
 * 3. ERROR HANDLING:
 *    - try/catch blocks catch errors and prevent app crashes
 *    - Always provide user-friendly error messages
 *    - Log errors to console for debugging
 * 
 * 4. STATE MANAGEMENT:
 *    - Keep a local copy of data (todos array)
 *    - Update local state when server operations succeed
 *    - Re-render UI when state changes
 * 
 * 5. DOM MANIPULATION:
 *    - Use JavaScript to create and modify HTML elements
 *    - Update the page without reloading
 *    - Provide immediate feedback to user actions
 * 
 * 6. SECURITY:
 *    - Always escape user input to prevent XSS attacks
 *    - Validate data before sending to server
 *    - Handle errors gracefully
 * 
 * ============================================================================
 */

// Made with Bob
