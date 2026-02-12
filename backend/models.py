"""
SQLAlchemy models for the Todo application.
"""
from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.sql import func
from database import Base


class Todo(Base):
    """
    Todo model representing a task item.
    
    Attributes:
        id: Primary key, auto-incrementing integer
        title: Title of the todo item (required)
        description: Detailed description of the todo (optional)
        completed: Boolean flag indicating completion status
        created_at: Timestamp of when the todo was created
    """
    __tablename__ = "todos"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(200), nullable=False)
    description = Column(String(500), nullable=True)
    completed = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    def to_dict(self):
        """
        Convert the Todo object to a dictionary for JSON serialization.
        
        Returns:
            dict: Dictionary representation of the Todo object
        """
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "completed": self.completed,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }

    def __repr__(self):
        """String representation of the Todo object."""
        return f"<Todo(id={self.id}, title='{self.title}', completed={self.completed})>"

# Made with Bob
