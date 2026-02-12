"""
Flask REST API for Todo application.
Provides CRUD endpoints for managing todo items.
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
from sqlalchemy.orm import Session
from database import engine, init_db, get_db
from models import Todo

# Initialize Flask app
app = Flask(__name__)

# Enable CORS for all routes (allows frontend to communicate with backend)
CORS(app)

# Initialize database on startup
with app.app_context():
    init_db()


@app.route('/api/todos', methods=['GET'])
def get_todos():
    """
    Get all todos.
    
    Returns:
        JSON response with list of all todos
    """
    db = next(get_db())
    try:
        todos = db.query(Todo).order_by(Todo.created_at.desc()).all()
        return jsonify({
            "success": True,
            "data": [todo.to_dict() for todo in todos],
            "error": None
        }), 200
    except Exception as e:
        return jsonify({
            "success": False,
            "data": None,
            "error": str(e)
        }), 500
    finally:
        db.close()


@app.route('/api/todos', methods=['POST'])
def create_todo():
    """
    Create a new todo.
    
    Expected JSON body:
        {
            "title": "Todo title",
            "description": "Optional description"
        }
    
    Returns:
        JSON response with created todo
    """
    db = next(get_db())
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data or 'title' not in data or not data['title'].strip():
            return jsonify({
                "success": False,
                "data": None,
                "error": "Title is required"
            }), 400
        
        # Create new todo
        new_todo = Todo(
            title=data['title'].strip(),
            description=data.get('description', '').strip() or None
        )
        
        db.add(new_todo)
        db.commit()
        db.refresh(new_todo)
        
        return jsonify({
            "success": True,
            "data": new_todo.to_dict(),
            "error": None
        }), 201
    except Exception as e:
        db.rollback()
        return jsonify({
            "success": False,
            "data": None,
            "error": str(e)
        }), 500
    finally:
        db.close()


@app.route('/api/todos/<int:todo_id>', methods=['PUT'])
def update_todo(todo_id):
    """
    Update a todo's completion status or other fields.
    
    Expected JSON body:
        {
            "completed": true/false,
            "title": "Updated title" (optional),
            "description": "Updated description" (optional)
        }
    
    Returns:
        JSON response with updated todo
    """
    db = next(get_db())
    try:
        data = request.get_json()
        
        # Find todo by ID
        todo = db.query(Todo).filter(Todo.id == todo_id).first()
        
        if not todo:
            return jsonify({
                "success": False,
                "data": None,
                "error": f"Todo with id {todo_id} not found"
            }), 404
        
        # Update fields if provided
        if 'completed' in data:
            todo.completed = bool(data['completed'])
        
        if 'title' in data and data['title'].strip():
            todo.title = data['title'].strip()
        
        if 'description' in data:
            todo.description = data['description'].strip() or None
        
        db.commit()
        db.refresh(todo)
        
        return jsonify({
            "success": True,
            "data": todo.to_dict(),
            "error": None
        }), 200
    except Exception as e:
        db.rollback()
        return jsonify({
            "success": False,
            "data": None,
            "error": str(e)
        }), 500
    finally:
        db.close()


@app.route('/api/todos/<int:todo_id>', methods=['DELETE'])
def delete_todo(todo_id):
    """
    Delete a todo by ID.
    
    Returns:
        JSON response confirming deletion
    """
    db = next(get_db())
    try:
        # Find todo by ID
        todo = db.query(Todo).filter(Todo.id == todo_id).first()
        
        if not todo:
            return jsonify({
                "success": False,
                "data": None,
                "error": f"Todo with id {todo_id} not found"
            }), 404
        
        db.delete(todo)
        db.commit()
        
        return jsonify({
            "success": True,
            "data": {"message": f"Todo with id {todo_id} deleted successfully"},
            "error": None
        }), 200
    except Exception as e:
        db.rollback()
        return jsonify({
            "success": False,
            "data": None,
            "error": str(e)
        }), 500
    finally:
        db.close()


@app.route('/api/health', methods=['GET'])
def health_check():
    """
    Health check endpoint to verify API is running.
    
    Returns:
        JSON response with status
    """
    return jsonify({
        "success": True,
        "data": {"status": "healthy", "message": "Todo API is running"},
        "error": None
    }), 200


if __name__ == '__main__':
    # Run the Flask development server
    # Using port 5001 to avoid conflicts with macOS AirPlay Receiver
    app.run(debug=True, host='0.0.0.0', port=5001)

# Made with Bob
