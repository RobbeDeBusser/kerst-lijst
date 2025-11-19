import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./Home";
import PersonPage from "./PersonPage";

function App() {
  return (
    <BrowserRouter>
      {/* Sneeuw effect over de hele app */}
      <div className="snowflake">❅</div>
      <div className="snowflake">❆</div>
      <div className="snowflake">❅</div>
      <div className="snowflake">❆</div>
      <div className="snowflake">❅</div>
      <div className="snowflake">❆</div>
      <div className="snowflake">❅</div>
      <div className="snowflake">❆</div>
      <div className="snowflake">❅</div>

      <Routes>
        {/* De startpagina */}
        <Route path="/" element={<Home />} />

        {/* De dynamische pagina (past zich aan per naam) */}
        <Route path="/list/:name" element={<PersonPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
