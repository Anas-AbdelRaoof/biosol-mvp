from a2wsgi import WSGIMiddleware
from app.main import app

# WSGI application wrapper for PythonAnywhere deployment
application = WSGIMiddleware(app)
