from fastapi import FastAPI, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List
import mysql.connector
from mysql.connector import pooling
import jwt
import bcrypt
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Farm Manager API")
security = HTTPBearer()

# MySQL Connection Pool
db_config = {
    "host": os.getenv("MYSQL_HOST", "localhost"),
    "user": os.getenv("MYSQL_USER", "root"),
    "password": os.getenv("MYSQL_PASSWORD", ""),
    "database": os.getenv("MYSQL_DATABASE", "farm_manager"),
    "pool_name": "farm_pool",
    "pool_size": 5
}

connection_pool = pooling.MySQLConnectionPool(**db_config)

JWT_SECRET = os.getenv("JWT_SECRET", "change-this-secret")
ALGORITHM = "HS256"

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database Helper
def get_db():
    conn = connection_pool.get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        yield cursor, conn
    finally:
        cursor.close()
        conn.close()

# Helper function to convert date objects to strings
def convert_date_to_string(row):
    """Convert datetime.date objects to ISO format strings in a dictionary"""
    if row and 'date' in row:
        if hasattr(row['date'], 'isoformat'):
            row['date'] = row['date'].isoformat()
    return row

# Initialize Database Tables
def init_db():
    conn = connection_pool.get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            name VARCHAR(255) NOT NULL,
            farm_name VARCHAR(255) NOT NULL,
            role VARCHAR(50) DEFAULT 'owner',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS income (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            category VARCHAR(255) NOT NULL,
            amount DECIMAL(10, 2) NOT NULL,
            description TEXT,
            date DATE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS expenses (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            category VARCHAR(255) NOT NULL,
            amount DECIMAL(10, 2) NOT NULL,
            description TEXT,
            date DATE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS activities (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            date DATE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    """)
    
    conn.commit()
    cursor.close()
    conn.close()
    print("✓ Database tables created")

# Models
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    farm_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    id: int
    email: str
    name: str
    farm_name: str
    role: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: User

class IncomeCreate(BaseModel):
    category: str
    amount: float
    description: str
    date: str

class Income(BaseModel):
    id: int
    category: str
    amount: float
    description: str
    date: str

class ExpenseCreate(BaseModel):
    category: str
    amount: float
    description: str
    date: str

class Expense(BaseModel):
    id: int
    category: str
    amount: float
    description: str
    date: str

class ActivityCreate(BaseModel):
    title: str
    description: str
    date: str

class Activity(BaseModel):
    id: int
    title: str
    description: str
    date: str

# Auth Helper
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: int) -> str:
    expire = datetime.utcnow() + timedelta(days=7)
    return jwt.encode(
        {"sub": str(user_id), "exp": expire},  # sub as string
        JWT_SECRET,
        algorithm=ALGORITHM
    )

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db=Depends(get_db)):
    cursor, conn = db
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[ALGORITHM])
        user_id = int(payload.get("sub"))  # convert back to int
        cursor.execute("SELECT id, email, name, farm_name, role FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Routes
@app.on_event("startup")
async def startup():
    init_db()

# Authentication routes
@app.post("/api/auth/register", response_model=TokenResponse)
async def register(user_data: UserRegister, db=Depends(get_db)):
    cursor, conn = db
    cursor.execute("SELECT id FROM users WHERE email = %s", (user_data.email,))
    if cursor.fetchone():
        raise HTTPException(status_code=400, detail="البريد الإلكتروني مسجل مسبقاً")
    
    hashed_pwd = hash_password(user_data.password)
    cursor.execute(
        "INSERT INTO users (email, password, name, farm_name) VALUES (%s, %s, %s, %s)",
        (user_data.email, hashed_pwd, user_data.name, user_data.farm_name)
    )
    conn.commit()
    user_id = cursor.lastrowid
    token = create_token(user_id)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=User(id=user_id, email=user_data.email, name=user_data.name, farm_name=user_data.farm_name, role="owner")
    )

@app.post("/api/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin, db=Depends(get_db)):
    cursor, conn = db
    cursor.execute("SELECT * FROM users WHERE email = %s", (credentials.email,))
    user = cursor.fetchone()
    if not user or not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="البريد الإلكتروني أو كلمة المرور غير صحيحة")
    token = create_token(user['id'])
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=User(id=user['id'], email=user['email'], name=user['name'], farm_name=user['farm_name'], role=user['role'])
    )

@app.get("/api/auth/me", response_model=User)
async def get_me(current_user=Depends(get_current_user)):
    return User(**current_user)

# Income routes
@app.post("/api/income", response_model=Income)
async def create_income(data: IncomeCreate, current_user=Depends(get_current_user), db=Depends(get_db)):
    cursor, conn = db
    cursor.execute(
        "INSERT INTO income (user_id, category, amount, description, date) VALUES (%s, %s, %s, %s, %s)",
        (current_user['id'], data.category, data.amount, data.description, data.date)
    )
    conn.commit()
    return Income(id=cursor.lastrowid, **data.dict())

@app.get("/api/income", response_model=List[Income])
async def get_income(current_user=Depends(get_current_user), db=Depends(get_db)):
    cursor, conn = db
    cursor.execute(
        "SELECT id, category, amount, description, date FROM income WHERE user_id = %s ORDER BY date DESC",
        (current_user['id'],)
    )
    rows = cursor.fetchall()
    # Convert date objects to strings
    for row in rows:
        convert_date_to_string(row)
    return [Income(**row) for row in rows]

@app.delete("/api/income/{income_id}")
async def delete_income(income_id: int, current_user=Depends(get_current_user), db=Depends(get_db)):
    cursor, conn = db
    cursor.execute("DELETE FROM income WHERE id = %s AND user_id = %s", (income_id, current_user['id']))
    conn.commit()
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Income not found")
    return {"message": "تم حذف الإيراد"}

# Expenses routes
@app.post("/api/expenses", response_model=Expense)
async def create_expense(data: ExpenseCreate, current_user=Depends(get_current_user), db=Depends(get_db)):
    cursor, conn = db
    cursor.execute(
        "INSERT INTO expenses (user_id, category, amount, description, date) VALUES (%s, %s, %s, %s, %s)",
        (current_user['id'], data.category, data.amount, data.description, data.date)
    )
    conn.commit()
    return Expense(id=cursor.lastrowid, **data.dict())

@app.get("/api/expenses", response_model=List[Expense])
async def get_expenses(current_user=Depends(get_current_user), db=Depends(get_db)):
    cursor, conn = db
    cursor.execute(
        "SELECT id, category, amount, description, date FROM expenses WHERE user_id = %s ORDER BY date DESC",
        (current_user['id'],)
    )
    rows = cursor.fetchall()
    # Convert date objects to strings
    for row in rows:
        convert_date_to_string(row)
    return [Expense(**row) for row in rows]

@app.delete("/api/expenses/{expense_id}")
async def delete_expense(expense_id: int, current_user=Depends(get_current_user), db=Depends(get_db)):
    cursor, conn = db
    cursor.execute("DELETE FROM expenses WHERE id = %s AND user_id = %s", (expense_id, current_user['id']))
    conn.commit()
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"message": "تم حذف المصروف"}

# Activities routes
@app.post("/api/activities", response_model=Activity)
async def create_activity(data: ActivityCreate, current_user=Depends(get_current_user), db=Depends(get_db)):
    cursor, conn = db
    cursor.execute(
        "INSERT INTO activities (user_id, title, description, date) VALUES (%s, %s, %s, %s)",
        (current_user['id'], data.title, data.description, data.date)
    )
    conn.commit()
    return Activity(id=cursor.lastrowid, **data.dict())

@app.get("/api/activities", response_model=List[Activity])
async def get_activities(current_user=Depends(get_current_user), db=Depends(get_db)):
    cursor, conn = db
    cursor.execute(
        "SELECT id, title, description, date FROM activities WHERE user_id = %s ORDER BY date DESC",
        (current_user['id'],)
    )
    rows = cursor.fetchall()
    # Convert date objects to strings
    for row in rows:
        convert_date_to_string(row)
    return [Activity(**row) for row in rows]

@app.delete("/api/activities/{activity_id}")
async def delete_activity(activity_id: int, current_user=Depends(get_current_user), db=Depends(get_db)):
    cursor, conn = db
    cursor.execute("DELETE FROM activities WHERE id = %s AND user_id = %s", (activity_id, current_user['id']))
    conn.commit()
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Activity not found")
    return {"message": "تم حذف النشاط"}

# Dashboard
@app.get("/api/dashboard")
async def get_dashboard(
    start_date: str = None,
    end_date: str = None,
    current_user=Depends(get_current_user),
    db=Depends(get_db)
):
    cursor, conn = db
    
    # Build query with date filters
    income_query = "SELECT * FROM income WHERE user_id = %s"
    expense_query = "SELECT * FROM expenses WHERE user_id = %s"
    activity_query = "SELECT * FROM activities WHERE user_id = %s"
    
    params_income = [current_user['id']]
    params_expense = [current_user['id']]
    params_activity = [current_user['id']]
    
    if start_date:
        income_query += " AND date >= %s"
        expense_query += " AND date >= %s"
        activity_query += " AND date >= %s"
        params_income.append(start_date)
        params_expense.append(start_date)
        params_activity.append(start_date)
    
    if end_date:
        income_query += " AND date <= %s"
        expense_query += " AND date <= %s"
        activity_query += " AND date <= %s"
        params_income.append(end_date)
        params_expense.append(end_date)
        params_activity.append(end_date)
    
    cursor.execute(income_query, tuple(params_income))
    income = cursor.fetchall()
    cursor.execute(expense_query, tuple(params_expense))
    expenses = cursor.fetchall()
    cursor.execute(activity_query + " ORDER BY date DESC LIMIT 5", tuple(params_activity))
    activities = cursor.fetchall()

    # Convert dates to strings
    for item in income:
        convert_date_to_string(item)
    for item in expenses:
        convert_date_to_string(item)
    for item in activities:
        convert_date_to_string(item)

    total_income = sum(float(i['amount']) for i in income)
    total_expenses = sum(float(e['amount']) for e in expenses)

    income_by_category = {}
    for i in income:
        income_by_category[i['category']] = income_by_category.get(i['category'], 0) + float(i['amount'])

    expense_by_category = {}
    for e in expenses:
        expense_by_category[e['category']] = expense_by_category.get(e['category'], 0) + float(e['amount'])

    return {
        "total_income": total_income,
        "total_expenses": total_expenses,
        "net_profit": total_income - total_expenses,
        "recent_income": income[:5],
        "recent_expenses": expenses[:5],
        "recent_activities": activities,
        "income_by_category": [{"category": k, "amount": v} for k, v in income_by_category.items()],
        "expense_by_category": [{"category": k, "amount": v} for k, v in expense_by_category.items()]
    }

# Users routes
@app.get("/api/users", response_model=List[User])
async def get_users(current_user=Depends(get_current_user), db=Depends(get_db)):
    cursor, conn = db
    cursor.execute(
        "SELECT id, email, name, farm_name, role FROM users WHERE farm_name = %s",
        (current_user['farm_name'],)
    )
    return [User(**row) for row in cursor.fetchall()]

@app.post("/api/users/invite", response_model=User)
async def invite_user(email: EmailStr, name: str, role: str, current_user=Depends(get_current_user), db=Depends(get_db)):
    cursor, conn = db
    cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
    if cursor.fetchone():
        raise HTTPException(status_code=400, detail="البريد الإلكتروني مسجل مسبقاً")
    
    temp_password = hash_password("temp123")
    cursor.execute(
        "INSERT INTO users (email, password, name, farm_name, role) VALUES (%s, %s, %s, %s, %s)",
        (email, temp_password, name, current_user['farm_name'], role)
    )
    conn.commit()
    return User(id=cursor.lastrowid, email=email, name=name, farm_name=current_user['farm_name'], role=role)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)