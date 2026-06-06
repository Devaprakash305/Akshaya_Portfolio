import pymysql
from app import app
from models import db, Admin, Project, Skill, Experience, Message

def init_db():
    # 1. Connect to MySQL server and ensure portfolio_db exists
    print("Connecting to MySQL server to check database...")
    try:
        conn = pymysql.connect(
            host='localhost',
            port=3306,
            user='root',
            password='root'
        )
        cursor = conn.cursor()
        cursor.execute("CREATE DATABASE IF NOT EXISTS portfolio_db")
        conn.commit()
        cursor.close()
        conn.close()
        print("Database 'portfolio_db' checked/created successfully.")
    except Exception as e:
        print(f"Error checking/creating database: {e}")
        print("Please ensure your local MySQL server is running at localhost:3306 with user 'root' and password 'root'.")
        return

    # 2. Re-create all tables and seed sample data
    with app.app_context():
        print("Creating tables...")
        db.create_all()
        
        # Check if we already have data (avoid duplicates)
        if Admin.query.first() is not None:
            print("Database already seeded. Skipping seeding.")
            return

        print("Seeding default admin...")
        admin = Admin(username='admin')
        admin.set_password('admin123')
        db.session.add(admin)

        print("Seeding sample skills...")
        skills = [
            Skill(name='HTML5 & CSS3', category='Frontend', proficiency=95, icon_class='fa-brands fa-html5'),
            Skill(name='JavaScript (ES6+)', category='Frontend', proficiency=90, icon_class='fa-brands fa-js'),
            Skill(name='React.js', category='Frontend', proficiency=85, icon_class='fa-brands fa-react'),
            Skill(name='Python & Flask', category='Backend', proficiency=80, icon_class='fa-brands fa-python'),
            Skill(name='Java', category='Backend', proficiency=75, icon_class='fa-brands fa-java'),
            Skill(name='MySQL', category='Backend', proficiency=85, icon_class='fa-solid fa-database'),
            Skill(name='Git & GitHub', category='Tools', proficiency=90, icon_class='fa-brands fa-github'),
            Skill(name='Docker', category='Tools', proficiency=65, icon_class='fa-brands fa-docker')
        ]
        db.session.bulk_save_objects(skills)

        print("Seeding sample projects...")
        projects = [
            Project(
                title='E-Commerce Platform API',
                description='A robust RESTful API built with Flask and MySQL featuring JWT user authentication, product catalogs, shopping cart functionality, and order processing.',
                technologies='Python, Flask, MySQL, JWT',
                image_url='https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=60',
                github_url='https://github.com/example/ecommerce-api',
                live_url='https://example.com/ecommerce-demo',
                category='backend'
            ),
            Project(
                title='Interactive Task Board',
                description='A Kanban-style project management board built using React.js. Supports drag-and-drop tasks, column filtering, and local storage state persistence.',
                technologies='React.js, JavaScript, CSS3, HTML5',
                image_url='https://images.unsplash.com/photo-1611224885990-ab7363d1f2a9?w=600&auto=format&fit=crop&q=60',
                github_url='https://github.com/example/kanban-board',
                live_url='https://example.com/kanban-demo',
                category='frontend'
            ),
            Project(
                title='Student Record Manager',
                description='A desktop application built in Java with Swing UI and JDBC, allowing administrators to manage student records and calculate performance statistics.',
                technologies='Java, Swing, JDBC, MySQL',
                image_url='https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=600&auto=format&fit=crop&q=60',
                github_url='https://github.com/example/student-manager',
                live_url='',
                category='fullstack'
            )
        ]
        db.session.bulk_save_objects(projects)

        print("Seeding sample experiences...")
        experiences = [
            Experience(
                title='Software Development Intern',
                company='TechSolutions Pvt. Ltd.',
                duration='Jan 2026 - Present',
                description='Developing full-stack web solutions using Python, Flask, and React. Optimizing database queries in MySQL, resulting in 20% faster load times. Collaborating in agile sprints and using Git version control.',
                type='work',
                order_index=1
            ),
            Experience(
                title='Bachelor of Technology in Computer Science',
                company='State University',
                duration='2022 - 2026',
                description='Specializing in software engineering, database systems, and web application design. Maintained a 8.5/10 CGPA. Active member of the coding club.',
                type='education',
                order_index=2
            )
        ]
        db.session.bulk_save_objects(experiences)

        print("Seeding sample contact message...")
        message = Message(
            name='John Doe',
            email='john.doe@example.com',
            subject='Inquiry about Freelance Project',
            message='Hello, I love your portfolio! I would like to discuss building a custom web application for my startup. Let me know when you are free to chat.',
            is_read=False
        )
        db.session.add(message)

        db.session.commit()
        print("Database seeded successfully!")

if __name__ == '__main__':
    init_db()
