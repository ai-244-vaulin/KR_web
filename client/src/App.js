import Container from "@mui/material/Container";
import React from "react";
import { useDispatch } from "react-redux";
import { Route, Routes } from "react-router-dom";


import { Header } from "./components";
import { AddOrUpdatePost, FullPost, Home, Login, Registration } from "./pages";

import { fetchAuthMe } from "./redux/slices/authSlice";

function App() {
  const dispatch = useDispatch();

  React.useEffect(() => {
    dispatch(fetchAuthMe())
  }, [])

  return (
    <>
      <Header />
      <Container maxWidth="lg">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/posts/:id" element={<FullPost />} />

          {/* Мы используем AddOrUpdatePost как для создания так и для редактирования постов */}
          <Route path="/posts/:id/edit" element={<AddOrUpdatePost />} />
          <Route path="/add-post" element={<AddOrUpdatePost />} />

          <Route path="/login" element={<Login />} />
          <Route path="/singup" element={<Registration />} />
        </Routes>
      </Container>
    </>
  );
}

export default App;
