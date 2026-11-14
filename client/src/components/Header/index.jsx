import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';

import { logout, selectIsAuth, deleteAccount } from '../../redux/slices/authSlice';
import { StatusLoading } from '../../redux/slices/postSlice';

import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import styles from './Header.module.scss';

export const Header = () => {
  const dispatch = useDispatch();

  const isAuth = useSelector(selectIsAuth)
  const { data, status } = useSelector((state) => state.auth);

  const onClickLogout = () => {
    if (window.confirm("Are you sure u wanna logout?")) {
      dispatch(logout())
      window.localStorage.removeItem("token")
    }
  };

  const onClickDeleteAccount = () => {
    if (window.confirm("Are you sure u wanna delete account?")) {
      dispatch(deleteAccount())
      dispatch(logout())
    }
  }

  function RenderUsersBlogName() {
    return status == StatusLoading.LOADING ? (
      <div>Loading ... blog</div>
    ) : (
      <div>{data?.username} BLOG</div>
    )
  }

  return (
    <div className={styles.root}>
      <Container maxWidth="lg">
        <div className={styles.inner}>
          {/* Ну `to="/?category=new&tag=none"` это костиль. Возможно с этим нужно что-то сделать.*/}
          <Link className={styles.logo} to="/?category=new&tag=none">
            {isAuth ? <RenderUsersBlogName /> : (
              <div>BLOG</div>
            )}
          </Link>
          <div className={styles.buttons}>
            {isAuth ? (
              <>
                <Link to="/add-post">
                  <Button variant="contained">Написать статью</Button>
                </Link>
                <Button onClick={onClickLogout} variant="contained" color="error">
                  Выйти
                </Button>
                <Button onClick={onClickDeleteAccount}>Delete account</Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outlined">Войти</Button>
                </Link>
                <Link to="/singup">
                  <Button variant="contained">Создать аккаунт</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
};
