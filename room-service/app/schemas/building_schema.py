from pydantic import BaseModel, ConfigDict, Field

#input saat menambahkan atau mengubah gedung
class BuildingIn(BaseModel):
    code: str = Field(min_length=1, max_length=10) #1-10 karakter
    name: str = Field(min_length=1, max_length=100) #1-100 karakter
    total_floors: int = Field(gt=0, le=100) #total lantai harus lebih dari 0 dan kurang dari atau sama dengan 100

#output saat mengambil data gedung
class BuildingOut(BuildingIn):
    model_config= ConfigDict(from_attributes=True) #setting agar bisa mengambil data dari model SQLAlchemy
    id:int

#supaya respons ruangan langsung menampilkan nama gedung
class BuildingSummary(BaseModel):
    model_config= ConfigDict(from_attributes=True)
    id: int
    code: str
    name: str