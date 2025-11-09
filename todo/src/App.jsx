import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import navbar from './components/navbar'


function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <navbar/>
      <div className="container">
      <div className="bg-red-600">
        hey i am red
        </div>
      </div>
    </>
  )
}

export default App
