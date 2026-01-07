import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import HowItWorksPage from '../pages/HowItWorksPage'
import { useNavigate } from 'react-router-dom'

const Navbar = () => {
  const navigate = useNavigate()

  return (
    <div className='flex items-center px-12 justify-between py-8'>
      <h1 className='text-bold text-3xl font-bold'>
        Quietly
      </h1>
      <div className='flex items-center gap-14 text-lg'>
        <a href="#trust">About</a>
        <a href="#works">How it Works</a>
        <button  onClick={() => navigate('/form')} className='rounded-full flex items-center gap-2 text-white bg-blue-500 px-5 py-3 cursor-pointer hover:bg-blue-600'>Report an Issue<ArrowUpRight/></button>
      </div>
    </div>
  )
}

export default Navbar