import Hero from '../components/home/Hero'
import CategoryStrip from '../components/home/CategoryStrip'
import RoomGrid from '../components/home/RoomGrid'

export default function Home({ resetKey, search, onSearch, category, onCategory, categories, buildings, rooms, bookings, onBook, onReset }) {
  return (
    <>
      <Hero key={resetKey} initial={search} onSearch={onSearch} buildings={buildings} />
      <CategoryStrip categories={categories} active={category} onChange={onCategory} />
      <RoomGrid rooms={rooms} bookings={bookings} search={search} onBook={onBook} onReset={onReset} />
    </>
  )
}