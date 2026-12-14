
import psycopg
from getpass import getpass

password = getpass("Enter PostgreSQL password: ")

try:
    with psycopg.connect(
        host="localhost",
        port=5432,
        dbname="ai_engineering_assistant",
        user="postgres",
        password=password
    ) as connection:
        with connection.cursor() as cursor:
            cursor.execute("SELECT current_database(), version()")
            result = cursor.fetchone()

            print("Connection successful!")
            print("Database:", result[0])
            print("PostgreSQL:", result[1].split(",")[0])

except Exception as error:
    print("Connection failed:", error)
