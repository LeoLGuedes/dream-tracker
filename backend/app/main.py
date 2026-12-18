from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI

from app.db import Connection, get_conn, pool 

from app.routers import mentors, requirements, students

@asynccontextmanager
async def lifespan(app: FastAPI):
    pool.open(wait=True, timeout=10)
    yield
    pool.close()

app = FastAPI(title="The Dream School API", lifespan=lifespan)

# ----------------------Rotas de consultas ao banco----------------
app.include_router(mentors.router)
app.include_router(requirements.router)
app.include_router(students.router)

@app.get("/health")
def health(conn: Connection = Depends(get_conn)):
    conn.execute("SELECT 1")
    return {"status": "ok", "database": "ok"}