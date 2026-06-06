from flask import Flask, jsonify, request, session
from flask_cors import CORS
from config import Config
from models import db, Admin, Project, Skill, Experience, Message
import os

app = Flask(__name__, static_folder='static', static_url_path='')
app.config.from_object(Config)

# Enable CORS for all routes (helpful for local development)
CORS(app, supports_credentials=True)

# Initialize database with app
db.init_app(app)

# Helper decorator to restrict endpoints to authenticated admins
def admin_required(f):
    from functools import wraps
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not session.get('admin_logged_in'):
            return jsonify({'error': 'Unauthorized admin access'}), 401
        return f(*args, **kwargs)
    return decorated_function

# --- STATIC FRONTEND ROUTE ---
@app.route('/')
def index():
    return app.send_static_file('index.html')

# --- PUBLIC GET ENDPOINTS ---

@app.route('/api/projects', methods=['GET'])
def get_projects():
    try:
        projects = Project.query.order_by(Project.created_at.desc()).all()
        return jsonify([p.to_dict() for p in projects]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/skills', methods=['GET'])
def get_skills():
    try:
        skills = Skill.query.all()
        return jsonify([s.to_dict() for s in skills]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/experiences', methods=['GET'])
def get_experiences():
    try:
        experiences = Experience.query.order_by(Experience.order_index.asc()).all()
        return jsonify([exp.to_dict() for exp in experiences]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# --- VISITOR CONTACT ENDPOINT ---

@app.route('/api/contact', methods=['POST'])
def submit_contact():
    try:
        data = request.json
        name = data.get('name')
        email = data.get('email')
        subject = data.get('subject', '')
        message_text = data.get('message')

        if not name or not email or not message_text:
            return jsonify({'error': 'Name, email, and message are required fields.'}), 400

        new_msg = Message(name=name, email=email, subject=subject, message=message_text)
        db.session.add(new_msg)
        db.session.commit()
        return jsonify({'message': 'Your message has been sent successfully!'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# --- ADMIN AUTHENTICATION ---

@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    try:
        data = request.json
        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            return jsonify({'error': 'Username and password are required.'}), 400

        admin = Admin.query.filter_by(username=username).first()
        if admin and admin.check_password(password):
            session['admin_logged_in'] = True
            session['admin_username'] = admin.username
            return jsonify({'message': 'Logged in successfully', 'username': admin.username}), 200
        
        return jsonify({'error': 'Invalid credentials'}), 401
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/logout', methods=['POST'])
def admin_logout():
    session.pop('admin_logged_in', None)
    session.pop('admin_username', None)
    return jsonify({'message': 'Logged out successfully'}), 200

@app.route('/api/admin/check', methods=['GET'])
def admin_check():
    if session.get('admin_logged_in'):
        return jsonify({'logged_in': True, 'username': session.get('admin_username')}), 200
    return jsonify({'logged_in': False}), 200

# --- ADMIN CRUD - PROJECTS ---

@app.route('/api/admin/projects', methods=['POST'])
@admin_required
def add_project():
    try:
        data = request.json
        new_project = Project(
            title=data.get('title'),
            description=data.get('description'),
            image_url=data.get('image_url', ''),
            technologies=data.get('technologies', ''),
            github_url=data.get('github_url', ''),
            live_url=data.get('live_url', ''),
            category=data.get('category', 'fullstack')
        )
        db.session.add(new_project)
        db.session.commit()
        return jsonify(new_project.to_dict()), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/projects/<int:project_id>', methods=['PUT', 'DELETE'])
@admin_required
def manage_project(project_id):
    project = Project.query.get_or_404(project_id)
    if request.method == 'DELETE':
        try:
            db.session.delete(project)
            db.session.commit()
            return jsonify({'message': 'Project deleted successfully'}), 200
        except Exception as e:
            return jsonify({'error': str(e)}), 500
            
    elif request.method == 'PUT':
        try:
            data = request.json
            project.title = data.get('title', project.title)
            project.description = data.get('description', project.description)
            project.image_url = data.get('image_url', project.image_url)
            project.technologies = data.get('technologies', project.technologies)
            project.github_url = data.get('github_url', project.github_url)
            project.live_url = data.get('live_url', project.live_url)
            project.category = data.get('category', project.category)
            db.session.commit()
            return jsonify(project.to_dict()), 200
        except Exception as e:
            return jsonify({'error': str(e)}), 500

# --- ADMIN CRUD - SKILLS ---

@app.route('/api/admin/skills', methods=['POST'])
@admin_required
def add_skill():
    try:
        data = request.json
        new_skill = Skill(
            name=data.get('name'),
            category=data.get('category', 'Frontend'),
            proficiency=int(data.get('proficiency', 80)),
            icon_class=data.get('icon_class', 'fa-solid fa-code')
        )
        db.session.add(new_skill)
        db.session.commit()
        return jsonify(new_skill.to_dict()), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/skills/<int:skill_id>', methods=['PUT', 'DELETE'])
@admin_required
def manage_skill(skill_id):
    skill = Skill.query.get_or_404(skill_id)
    if request.method == 'DELETE':
        try:
            db.session.delete(skill)
            db.session.commit()
            return jsonify({'message': 'Skill deleted successfully'}), 200
        except Exception as e:
            return jsonify({'error': str(e)}), 500
            
    elif request.method == 'PUT':
        try:
            data = request.json
            skill.name = data.get('name', skill.name)
            skill.category = data.get('category', skill.category)
            skill.proficiency = int(data.get('proficiency', skill.proficiency))
            skill.icon_class = data.get('icon_class', skill.icon_class)
            db.session.commit()
            return jsonify(skill.to_dict()), 200
        except Exception as e:
            return jsonify({'error': str(e)}), 500

# --- ADMIN CRUD - EXPERIENCES ---

@app.route('/api/admin/experiences', methods=['POST'])
@admin_required
def add_experience():
    try:
        data = request.json
        new_exp = Experience(
            title=data.get('title'),
            company=data.get('company'),
            duration=data.get('duration'),
            description=data.get('description', ''),
            type=data.get('type', 'work'),
            order_index=int(data.get('order_index', 0))
        )
        db.session.add(new_exp)
        db.session.commit()
        return jsonify(new_exp.to_dict()), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/experiences/<int:exp_id>', methods=['PUT', 'DELETE'])
@admin_required
def manage_experience(exp_id):
    exp = Experience.query.get_or_404(exp_id)
    if request.method == 'DELETE':
        try:
            db.session.delete(exp)
            db.session.commit()
            return jsonify({'message': 'Experience deleted successfully'}), 200
        except Exception as e:
            return jsonify({'error': str(e)}), 500
            
    elif request.method == 'PUT':
        try:
            data = request.json
            exp.title = data.get('title', exp.title)
            exp.company = data.get('company', exp.company)
            exp.duration = data.get('duration', exp.duration)
            exp.description = data.get('description', exp.description)
            exp.type = data.get('type', exp.type)
            exp.order_index = int(data.get('order_index', exp.order_index))
            db.session.commit()
            return jsonify(exp.to_dict()), 200
        except Exception as e:
            return jsonify({'error': str(e)}), 500

# --- ADMIN INBOX - MESSAGES ---

@app.route('/api/admin/messages', methods=['GET'])
@admin_required
def get_messages():
    try:
        messages = Message.query.order_by(Message.created_at.desc()).all()
        return jsonify([m.to_dict() for m in messages]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/messages/<int:msg_id>', methods=['PUT', 'DELETE'])
@admin_required
def manage_message(msg_id):
    msg = Message.query.get_or_404(msg_id)
    if request.method == 'DELETE':
        try:
            db.session.delete(msg)
            db.session.commit()
            return jsonify({'message': 'Message deleted successfully'}), 200
        except Exception as e:
            return jsonify({'error': str(e)}), 500
            
    elif request.method == 'PUT':
        try:
            data = request.json
            msg.is_read = data.get('is_read', msg.is_read)
            db.session.commit()
            return jsonify(msg.to_dict()), 200
        except Exception as e:
            return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Flask serves on http://127.0.0.1:5000/
    app.run(debug=True)
