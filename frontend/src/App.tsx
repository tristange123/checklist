import {BrowserRouter, Routes, Route} from 'react-router-dom';
import Checklist from './pages/checklist.tsx';
import Signup from './pages/signup.tsx';


function App() {
  return(
  <BrowserRouter>
    <Routes>
      <Route index element = {<Signup/>}></Route>
      <Route path = '/checklist' element = {<Checklist/>}></Route>
    </Routes>
  </BrowserRouter>
  )
}

export default App
