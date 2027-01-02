from pydantic import BaseModel, ConfigDict, Field

#input saat menambahkan atau mengubah kategori
class CategoryIn(BaseModel):
    code: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=100)
    description: str | None = Field(None, max_length=500) #setiap kategori bisa memiliki deskripsi, tapi tidak wajib. Kalau ada, maksimal 500 karakter

#output saat mengambil data kategori
class CategoryOut(CategoryIn):
    model_config = ConfigDict(from_attributes=True)

    id: int

#supaya respons ruangan langsung menampilkan nama kategori
class CategorySummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str