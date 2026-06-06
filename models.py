from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class Admin(db.Model):
    __tablename__ = 'admins'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

class ProfileSetting(db.Model):
    __tablename__ = 'profile_settings'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, default='Amrit Pal Singh')
    title = db.Column(db.String(100), nullable=False, default='Full-Stack Developer')
    bio_summary = db.Column(db.Text)
    bio_details = db.Column(db.Text)
    profile_image_url = db.Column(db.String(255))
    github_url = db.Column(db.String(255))
    linkedin_url = db.Column(db.String(255))
    twitter_url = db.Column(db.String(255))
    stat_projects_count = db.Column(db.String(20), default='12+')
    stat_experience_years = db.Column(db.String(20), default='03+')
    stat_custom_metric = db.Column(db.String(20), default='99%')
    stat_custom_label = db.Column(db.String(50), default='Client Satisfaction')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'title': self.title,
            'bio_summary': self.bio_summary,
            'bio_details': self.bio_details,
            'profile_image_url': self.profile_image_url,
            'github_url': self.github_url,
            'linkedin_url': self.linkedin_url,
            'twitter_url': self.twitter_url,
            'stat_projects_count': self.stat_projects_count,
            'stat_experience_years': self.stat_experience_years,
            'stat_custom_metric': self.stat_custom_metric,
            'stat_custom_label': self.stat_custom_label
        }

class Certification(db.Model):
    __tablename__ = 'certifications'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    issuer = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), nullable=False)  # 'hackathon', 'paper', 'conference', 'activity'
    image_url = db.Column(db.String(255))
    date_earned = db.Column(db.String(50))
    verification_url = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'issuer': self.issuer,
            'category': self.category,
            'image_url': self.image_url,
            'date_earned': self.date_earned,
            'verification_url': self.verification_url,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }

class Project(db.Model):
    __tablename__ = 'projects'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)
    image_url = db.Column(db.String(255))
    technologies = db.Column(db.String(255))  # Comma-separated list
    github_url = db.Column(db.String(255))
    live_url = db.Column(db.String(255))
    category = db.Column(db.String(50))  # e.g., 'frontend', 'backend', 'fullstack'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'image_url': self.image_url,
            'technologies': [t.strip() for t in self.technologies.split(',')] if self.technologies else [],
            'github_url': self.github_url,
            'live_url': self.live_url,
            'category': self.category,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }

class Skill(db.Model):
    __tablename__ = 'skills'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    category = db.Column(db.String(50))  # 'Frontend', 'Backend', 'Tools'
    proficiency = db.Column(db.Integer)  # 0 to 100 percentage
    icon_class = db.Column(db.String(50))  # FontAwesome icon class (e.g. 'fab fa-react')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'category': self.category,
            'proficiency': self.proficiency,
            'icon_class': self.icon_class
        }

class Experience(db.Model):
    __tablename__ = 'experiences'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    company = db.Column(db.String(100), nullable=False)
    duration = db.Column(db.String(50), nullable=False)
    description = db.Column(db.Text)
    type = db.Column(db.String(20))  # 'work' or 'education'
    order_index = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'company': self.company,
            'duration': self.duration,
            'description': self.description,
            'type': self.type,
            'order_index': self.order_index
        }

class Message(db.Model):
    __tablename__ = 'messages'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), nullable=False)
    subject = db.Column(db.String(150))
    message = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'subject': self.subject,
            'message': self.message,
            'is_read': self.is_read,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }
