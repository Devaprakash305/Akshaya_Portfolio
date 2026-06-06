import os

class Config:
    # Secret key for sessions/tokens
    SECRET_KEY = os.environ.get('SECRET_KEY', 'super-secret-key-182739')
    
    # MySQL connection string using the credentials verified from your environment
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        'DATABASE_URL', 
        'mysql+pymysql://root:root@localhost:3306/portfolio_db'
    )
    
    SQLALCHEMY_TRACK_MODIFICATIONS = False
