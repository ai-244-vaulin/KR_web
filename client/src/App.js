import React from "react";
import Container from "@mui/material/Container";
import { useDispatch, useSelector } from "react-redux";
import { Link, Route, Routes } from "react-router-dom";

import { Header } from "./components";
import {
  AddOrUpdatePost,
  Bookmarks,
  FullPost,
  Home,
  Login,
  Moderation,
  Registration,
} from "./pages";

import { fetchAuthMe, selectIsAuth } from "./redux/slices/authSlice";
import { fetchBookmarks } from "./redux/slices/bookmarkSlice";

function App() {
  const dispatch = useDispatch();
  const isAuth = useSelector(selectIsAuth);

  React.useEffect(() => {
    dispatch(fetchAuthMe());
  }, [dispatch]);

  React.useEffect(() => {
    if (isAuth) {
      dispatch(fetchBookmarks());
    }
  }, [dispatch, isAuth]);

  return (
    <>
      <Header />
      <Container maxWidth="lg" sx={{ pb: 5 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/posts/:id" element={<FullPost />} />
          <Route path="/posts/:id/edit" element={<AddOrUpdatePost />} />
          <Route path="/add-post" element={<AddOrUpdatePost />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/moderation" element={<Moderation />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Registration />} />
          <Route
            path="*"
            element={
              <div style={{ textAlign: "center", padding: 40 }}>
                <h2>404 - Page not found</h2>
                <Link to="/">Go back to home</Link>
              </div>
            }
          />
        </Routes>
      </Container>
    </>
  );
}

export default App;
