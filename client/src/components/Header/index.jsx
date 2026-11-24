import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import {
  logout,
  selectAuthData,
  selectIsAuth,
  selectIsModerator,
} from "../../redux/slices/authSlice";
import { clearBookmarks, selectBookmarks } from "../../redux/slices/bookmarkSlice";

import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import styles from "./Header.module.scss";

export const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isAuth = useSelector(selectIsAuth);
  const user = useSelector(selectAuthData);
  const isMod = useSelector(selectIsModerator);
  const bookmarks = useSelector(selectBookmarks);

  const onClickLogout = () => {
    if (window.confirm("Log out of your account?")) {
      dispatch(logout());
      dispatch(clearBookmarks());
      navigate("/");
    }
  };

  return (
    <header className={styles.root}>
      <Container maxWidth="lg">
        <div className={styles.inner}>
          <div className={styles.left}>
            <Link className={styles.logo} to="/">
              <span>Blog</span>
            </Link>
            <Link className={styles.navLink} to="/">
              Posts
            </Link>
            {isAuth && (
              <Link className={styles.navLink} to="/bookmarks">
                Saved ({bookmarks.length})
              </Link>
            )}
            {isMod && (
              <Link className={styles.navLink} to="/moderation">
                Moderation
              </Link>
            )}
          </div>

          <div className={styles.buttons}>
            {isAuth ? (
              <>
                <span className={styles.userText}>
                  {user?.username}
                  {isMod ? " [Mod]" : ""}
                </span>
                <Button component={Link} to="/add-post" variant="contained" size="small">
                  New Post
                </Button>
                <Button
                  onClick={onClickLogout}
                  variant="outlined"
                  size="small"
                  sx={{ color: "#e2e8f0", borderColor: "#64748b" }}
                >
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Button
                  component={Link}
                  to="/login"
                  variant="outlined"
                  size="small"
                  sx={{ color: "#ffffff", borderColor: "#64748b" }}
                >
                  Log in
                </Button>
                <Button component={Link} to="/register" variant="contained" size="small">
                  Sign up
                </Button>
              </>
            )}
          </div>
        </div>
      </Container>
    </header>
  );
};
