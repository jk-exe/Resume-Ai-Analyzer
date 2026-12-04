import mysql.connector
from mysql.connector import pooling
import os

db_config = {
    "host": "localhost",
    "user": "root",
    "password": "123456",
    "database": "campus-ai",
    "port":9999
}

connection_pool = pooling.MySQLConnectionPool(
    pool_name="auth_pool",
    pool_size=10,
    **db_config
)

def get_connection():
    try:
        conn = connection_pool.get_connection()
        print("DB Connected")
        return conn
    except Exception as e:
        print("DB ERROR:", e)
        raise