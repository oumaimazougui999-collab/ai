import React,{useState} from 'react';
import Sidebar from './Sidebar';
import Header from './Header';


const AppLayout = ({children}) => {
  const [isSidebarOpen, setisSidebarOpen] = useState(false)
  const toggleSidebar=()=>{
    setisSidebarOpen(!isSidebarOpen)
  }

  return (
    <div className="relative flex min-h-screen bg-transparent text-neutral-900">
      <div className="hero-orb left-[-140px] top-[-120px] h-80 w-80 bg-emerald-300/18" />
      <div className="hero-orb bottom-[-120px] right-[-140px] h-96 w-96 bg-teal-300/14" />
      <Sidebar isSidebarOpen={isSidebarOpen}toggleSidebar={toggleSidebar}/>
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header toggleSidebar={toggleSidebar}/>
        <main className="flex-1 overflow-x-hidden overflow-y-auto px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
     </div> 
  )
}

export default AppLayout
