import React from 'react'
import LibraryHeader from './LibraryHeader'
import CurrentlyReading from './CurrentlyReading'
import FinishedBooks from './FinishedBooks'

function MyLibraryComponent() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_70%_0%,rgba(99,102,241,0.14),transparent_32%),linear-gradient(180deg,#090f1e_0%,#070c18_100%)] text-white p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
        <LibraryHeader />
        <CurrentlyReading />
        <FinishedBooks />
      </div>
    </div>
  )
}

export default MyLibraryComponent
